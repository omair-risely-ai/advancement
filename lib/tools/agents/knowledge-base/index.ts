/**
 * Knowledge Base Agent Tools
 *
 * Tools for searching and managing institutional knowledge base documents.
 *
 * - understandQuery: Analyze queries and generate similar questions (call first!)
 * - searchKnowledgeBase: Semantic search with multi-query support
 * - addResource: Dynamically add content during conversations
 */

export {
  searchKnowledgeBaseTool,
  searchKnowledgeBaseImpl,
  type KnowledgeBaseSearchResult,
} from './search-knowledge-base';

export {
  understandQueryTool,
  understandQueryImpl,
  type QueryUnderstanding,
} from './understand-query';

export {
  addResourceTool,
  addResourceImpl,
  type AddResourceResult,
} from './add-resource';
