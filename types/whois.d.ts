declare module 'whois' {
  interface WhoisOptions {
    server?: string;
    follow?: number;
    timeout?: number;
    verbose?: boolean;
  }

  function lookup(
    domain: string,
    callback: (err: Error | null, data: string) => void
  ): void;

  function lookup(
    domain: string,
    options: WhoisOptions,
    callback: (err: Error | null, data: string) => void
  ): void;

  export { lookup, WhoisOptions };
}