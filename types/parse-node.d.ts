/**
 * Type declarations for parse/node
 *
 * This augments the Parse SDK types for server-side usage.
 */
declare module 'parse/node' {
  namespace Parse {
    function initialize(applicationId: string, javaScriptKey?: string, masterKey?: string): void;
    let serverURL: string;

    class Object<T extends Parse.Attributes = Parse.Attributes> {
      constructor(className: string, attributes?: T);
      id: string;
      className: string;
      get<K extends keyof T>(attr: K): T[K];
      set<K extends keyof T>(key: K, value: T[K]): this;
      save(options?: { useMasterKey?: boolean }): Promise<this>;
      destroy(options?: { useMasterKey?: boolean }): Promise<this>;
      toJSON(): T & { objectId: string; createdAt: string; updatedAt: string };

      static extend<T extends Parse.Attributes = Parse.Attributes>(
        className: string,
        protoProps?: Record<string, unknown>,
        classProps?: Record<string, unknown>
      ): new (attributes?: T) => Parse.Object<T>;

      static saveAll<T extends Parse.Object>(
        list: T[],
        options?: { useMasterKey?: boolean }
      ): Promise<T[]>;

      static destroyAll<T extends Parse.Object>(
        list: T[],
        options?: { useMasterKey?: boolean }
      ): Promise<T[]>;
    }

    class Query<T extends Parse.Object = Parse.Object> {
      constructor(objectClass: string | (new () => T));
      equalTo(key: string, value: unknown): this;
      containedIn(key: string, values: unknown[]): this;
      matches(key: string, regex: RegExp): this;
      limit(n: number): this;
      skip(n: number): this;
      descending(key: string): this;
      ascending(key: string): this;
      include(key: string): this;
      select(...keys: string[]): this;
      count(options?: { useMasterKey?: boolean }): Promise<number>;
      find(options?: { useMasterKey?: boolean }): Promise<T[]>;
      first(options?: { useMasterKey?: boolean }): Promise<T | undefined>;
      get(objectId: string, options?: { useMasterKey?: boolean }): Promise<T>;
    }

    interface Attributes {
      [key: string]: unknown;
    }
  }

  export = Parse;
}
