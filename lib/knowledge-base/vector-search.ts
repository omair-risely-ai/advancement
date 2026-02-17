/**
 * Knowledge Base Vector Search
 *
 * MongoDB Atlas Vector Search integration for semantic search
 * across knowledge base chunks.
 *
 * Supports opt-in query expansion for improved recall via multi-query search.
 */

import { MongoClient, Db, Collection } from 'mongodb';
import { SearchOptions, SearchResult } from './types';
import { generateEmbedding, generateEmbeddings } from './embeddings';
import { expandQuery, getAllSearchQueries } from './query-expansion';

// ============================================================================
// MongoDB Connection
// ============================================================================

let mongoClient: MongoClient | null = null;
let db: Db | null = null;

/**
 * Get MongoDB client (singleton).
 */
async function getMongoClient(): Promise<MongoClient> {
  if (mongoClient) return mongoClient;

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set');
  }

  mongoClient = new MongoClient(uri);
  await mongoClient.connect();
  return mongoClient;
}

/**
 * Get database instance.
 */
async function getDatabase(): Promise<Db> {
  if (db) return db;

  const client = await getMongoClient();

  // Extract database name from URI or use default
  const dbName = process.env.MONGODB_DATABASE || 'risely';
  db = client.db(dbName);
  return db;
}

/**
 * Close MongoDB connection (for cleanup).
 */
export async function closeConnection(): Promise<void> {
  if (mongoClient) {
    await mongoClient.close();
    mongoClient = null;
    db = null;
  }
}

// ============================================================================
// Vector Search
// ============================================================================

const CHUNK_COLLECTION = 'KBChunk';
const VECTOR_INDEX_NAME = 'kb_vector_search';

/**
 * Perform semantic search using MongoDB Atlas Vector Search.
 *
 * When enableQueryExpansion is true:
 * 1. Expands the original query into semantically similar variations
 * 2. Generates embeddings for all queries in parallel
 * 3. Runs vector searches for each embedding
 * 4. Deduplicates results by chunkId, keeping highest score
 */
export async function semanticSearch(
  options: SearchOptions
): Promise<SearchResult[]> {
  const {
    schoolId,
    query,
    limit = 5,
    threshold = 0.7,
    documentIds,
    categories,
    enableQueryExpansion = false, // Opt-in, disabled by default
  } = options;

  console.log(
    `[KB Search] Searching for: "${query}" in school: ${schoolId}, expansion: ${enableQueryExpansion}`
  );

  // Get database and collection
  const database = await getDatabase();
  const collection = database.collection(CHUNK_COLLECTION);

  // Debug: Check how many chunks exist for this school
  const chunkCount = await collection.countDocuments({ schoolId });
  console.log(`[KB Search] Total chunks in school "${schoolId}": ${chunkCount}`);

  // Build filter for schoolId (required for multi-tenancy)
  const filter: Record<string, unknown> = {
    schoolId: schoolId,
  };

  // Optional: filter by specific documents
  if (documentIds && documentIds.length > 0) {
    filter.documentId = { $in: documentIds };
  }

  // Determine queries to search
  let allQueries = [query];
  if (enableQueryExpansion) {
    try {
      const expansion = await expandQuery(query);
      allQueries = getAllSearchQueries(expansion);
      console.log(`[KB Search] Expanded to ${allQueries.length} queries`);
    } catch (error) {
      console.warn('[KB Search] Query expansion failed, using original query:', error);
    }
  }

  // Generate embeddings for all queries
  const embeddings = await generateEmbeddings(allQueries);
  console.log(`[KB Search] Generated ${embeddings.length} embeddings`);

  // Run searches for all embeddings in parallel
  const searchPromises = embeddings.map((embedding) =>
    runSingleVectorSearch(collection, embedding, filter, limit, threshold, categories)
  );

  const allResultSets = await Promise.all(searchPromises);

  // Deduplicate results by chunkId, keeping highest score
  const resultMap = new Map<string, SearchResult>();
  for (const results of allResultSets) {
    for (const result of results) {
      const existing = resultMap.get(result.chunkId);
      if (!existing || result.score > existing.score) {
        resultMap.set(result.chunkId, result);
      }
    }
  }

  // Sort by score and return top N
  const dedupedResults = Array.from(resultMap.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);

  console.log(
    `[KB Search] Found ${dedupedResults.length} unique results from ${allResultSets.flat().length} total`
  );

  return dedupedResults;
}

/**
 * Run a single vector search query.
 * Extracted for reuse in multi-query search.
 */
async function runSingleVectorSearch(
  collection: Collection,
  queryEmbedding: number[],
  filter: Record<string, unknown>,
  limit: number,
  threshold: number,
  categories?: string[]
): Promise<SearchResult[]> {
  // Build aggregation pipeline
  const pipeline: object[] = [
    {
      $vectorSearch: {
        index: VECTOR_INDEX_NAME,
        path: 'embedding',
        queryVector: queryEmbedding,
        numCandidates: limit * 10, // Oversampling for better results
        limit: limit * 2, // Get extra to filter by threshold
        filter: filter,
      },
    },
    {
      $project: {
        _id: 1,
        documentId: 1,
        content: 1,
        pageNumber: 1,
        sectionTitle: 1,
        score: { $meta: 'vectorSearchScore' },
      },
    },
    {
      $match: {
        score: { $gte: threshold },
      },
    },
    {
      $limit: limit,
    },
    ];

  const results = await collection.aggregate(pipeline).toArray();

  // Get unique document IDs to fetch document info
  const documentIds = [...new Set(results.map((doc) => doc.documentId))];

  // Fetch document info separately (Parse stores objectId as _id in a different format)
  const database = await getDatabase();
  const docCollection = database.collection('KBDocument');
  const documents = await docCollection
    .find({ _id: { $in: documentIds.map(id => id) } })
    .project({ _id: 1, title: 1, filename: 1, category: 1 })
    .toArray();

  // Also try looking up by objectId field (Parse Server format)
  const documentsByObjectId = await docCollection
    .find({ objectId: { $in: documentIds } })
    .project({ objectId: 1, title: 1, filename: 1, category: 1 })
    .toArray();

  // Create a map for quick lookup (try both _id and objectId)
  const docMap = new Map<string, { title: string; filename: string; category?: string }>();
  for (const doc of documents) {
    docMap.set(doc._id.toString(), { title: doc.title, filename: doc.filename, category: doc.category });
  }
  for (const doc of documentsByObjectId) {
    docMap.set(doc.objectId, { title: doc.title, filename: doc.filename, category: doc.category });
  }

  // Filter by categories if specified
  let filteredResults = results;
  if (categories && categories.length > 0) {
    filteredResults = results.filter((doc) => {
      const docInfo = docMap.get(doc.documentId);
      return docInfo && categories.includes(docInfo.category || '');
    });
  }

  return filteredResults.map((doc) => {
    const docInfo = docMap.get(doc.documentId);
    return {
      chunkId: doc._id.toString(),
      documentId: doc.documentId,
      content: doc.content,
      score: doc.score,
      pageNumber: doc.pageNumber,
      sectionTitle: doc.sectionTitle,
      document: {
        id: doc.documentId,
        title: docInfo?.title || 'Unknown',
        filename: docInfo?.filename || 'Unknown',
        category: docInfo?.category,
      },
    };
  });
}

/**
 * Simple keyword search fallback (when vector search index isn't ready).
 */
export async function keywordSearch(
  schoolId: string,
  query: string,
  limit: number = 5
): Promise<SearchResult[]> {
  const database = await getDatabase();
  const collection = database.collection(CHUNK_COLLECTION);

  // Simple text search using regex
  const results = await collection
    .find({
      schoolId,
      content: { $regex: query, $options: 'i' },
    })
    .limit(limit)
    .toArray();

  return results.map((doc) => ({
    chunkId: doc._id.toString(),
    documentId: doc.documentId,
    content: doc.content,
    score: 1.0, // No score for keyword search
    pageNumber: doc.pageNumber,
    sectionTitle: doc.sectionTitle,
    document: {
      id: doc.documentId,
      title: 'Unknown',
      filename: 'Unknown',
    },
  }));
}

/**
 * Check if vector search index exists.
 */
export async function checkVectorIndexExists(): Promise<boolean> {
  try {
    const database = await getDatabase();
    const collection = database.collection(CHUNK_COLLECTION);

    // List search indexes
    const indexes = await collection.listSearchIndexes().toArray();
    return indexes.some((idx) => idx.name === VECTOR_INDEX_NAME);
  } catch {
    return false;
  }
}
