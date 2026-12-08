import { Buffer } from "buffer";
import { Address } from "@stellar/stellar-sdk";
import {
  AssembledTransaction,
  Client as ContractClient,
  ClientOptions as ContractClientOptions,
  MethodOptions,
  Result,
  Spec as ContractSpec,
} from "@stellar/stellar-sdk/contract";
import type {
  u32,
  i32,
  u64,
  i64,
  u128,
  i128,
  u256,
  i256,
  Option,
  Timepoint,
  Duration,
} from "@stellar/stellar-sdk/contract";
export * from "@stellar/stellar-sdk";
export * as contract from "@stellar/stellar-sdk/contract";
export * as rpc from "@stellar/stellar-sdk/rpc";

if (typeof window !== "undefined") {
  //@ts-ignore Buffer exists
  window.Buffer = window.Buffer || Buffer;
}


export const networks = {
  testnet: {
    networkPassphrase: "Test SDF Network ; September 2015",
    contractId: "CBLDZCP2KRL5HZCFTK3SLZBEP7DBY7WRG6VXJFVTKQKNFA3CFG7U63LQ",
  }
} as const

/**
 * Errors returned by the SorobanScope `registry` contract.
 * 
 * The numeric discriminants are part of the public ABI: the indexer and the
 * TypeScript bindings rely on them, so **do not renumber** existing variants.
 */
export const RegistryError = {
  /**
   * `initialize` has not been called yet.
   */
  1: {message:"NotInitialized"},
  /**
   * `initialize` was already called.
   */
  2: {message:"AlreadyInitialized"},
  /**
   * No entry exists for the requested id.
   */
  3: {message:"NotFound"},
  /**
   * The caller is not allowed to perform this action.
   */
  4: {message:"Unauthorized"},
  /**
   * `name` must not be empty.
   */
  5: {message:"EmptyName"},
  /**
   * `name` exceeds the maximum length.
   */
  6: {message:"NameTooLong"},
  /**
   * `source_url` exceeds the maximum length.
   */
  7: {message:"UriTooLong"},
  /**
   * The caller is not the current owner of the entry.
   */
  8: {message:"NotOwner"},
  /**
   * The new owner is the same as the current owner.
   */
  9: {message:"SameOwner"},
  /**
   * The configured registration fee is invalid (negative).
   */
  10: {message:"InvalidFee"},
  /**
   * A counter or id arithmetic operation overflowed.
   */
  11: {message:"Overflow"}
}







/**
 * A decoded, indexer-friendly description of a registered Soroban contract.
 */
export interface ContractEntry {
  /**
 * Whether the entry is active (indexer should poll it).
 */
active: boolean;
  /**
 * The Soroban contract being indexed.
 */
contract_id: string;
  /**
 * Monotonic id assigned on registration.
 */
id: u32;
  /**
 * Human readable display name.
 */
name: string;
  /**
 * Address that owns (and may update / transfer) this entry.
 */
owner: string;
  /**
 * Ledger sequence at which the entry was created.
 */
registered_at_ledger: u32;
  /**
 * URL to the contract's source code (repo, gist, ...).
 */
source_url: string;
  /**
 * Ledger sequence of the last `update`.
 */
updated_at_ledger: u32;
  /**
 * Claimed Wasm hash of the deployed contract executable.
 */
wasm_hash: Buffer;
}

export interface Client {
  /**
   * Construct and simulate a fee transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Current fee configuration as `(token, amount)`.
   */
  fee: (options?: MethodOptions) => Promise<AssembledTransaction<readonly [Option<string>, i128]>>

  /**
   * Construct and simulate a get transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Fetch a single entry by id.
   */
  get: ({id}: {id: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Result<ContractEntry>>>

  /**
   * Construct and simulate a list transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Paginated listing of entries in id order.
   */
  list: ({start, limit}: {start: u32, limit: u32}, options?: MethodOptions) => Promise<AssembledTransaction<Array<ContractEntry>>>

  /**
   * Construct and simulate a admin transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Current admin address.
   */
  admin: (options?: MethodOptions) => Promise<AssembledTransaction<Result<string>>>

  /**
   * Construct and simulate a count transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Number of entries ever registered (next id).
   */
  count: (options?: MethodOptions) => Promise<AssembledTransaction<u32>>

  /**
   * Construct and simulate a update transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Update the mutable metadata of an entry the caller owns.
   */
  update: ({owner, id, name, source_url, wasm_hash}: {owner: string, id: u32, name: string, source_url: string, wasm_hash: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a set_fee transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Admin-only: change the registration fee.
   */
  set_fee: ({admin, fee_token, fee_amount}: {admin: string, fee_token: Option<string>, fee_amount: i128}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a register transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Register a contract for indexing. Returns the assigned entry id.
   * 
   * If a fee is configured, `owner` must have authorized a SAC transfer of
   * `fee_amount` of `fee_token` to the registry admin (this happens as part
   * of `owner`'s authorization for this call).
   */
  register: ({owner, contract_id, name, source_url, wasm_hash}: {owner: string, contract_id: string, name: string, source_url: string, wasm_hash: Buffer}, options?: MethodOptions) => Promise<AssembledTransaction<Result<u32>>>

  /**
   * Construct and simulate a initialize transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Initialize the registry. Can only be called once.
   * 
   * * `admin` - the address allowed to change the fee.
   * * `fee_token` - optional SAC token used to charge a registration fee.
   * * `fee_amount` - fee amount in the token's smallest unit (0 = free).
   */
  initialize: ({admin, fee_token, fee_amount}: {admin: string, fee_token: Option<string>, fee_amount: i128}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a set_active transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Enable or disable indexing for an entry the caller owns.
   */
  set_active: ({owner, id, active}: {owner: string, id: u32, active: boolean}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a transfer_ownership transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Transfer ownership of an entry to `new_owner`.
   */
  transfer_ownership: ({current_owner, id, new_owner}: {current_owner: string, id: u32, new_owner: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

}
export class Client extends ContractClient {
  static async deploy<T = Client>(
    /** Options for initializing a Client as well as for calling a method, with extras specific to deploying. */
    options: MethodOptions &
      Omit<ContractClientOptions, "contractId"> & {
        /** The hash of the Wasm blob, which must already be installed on-chain. */
        wasmHash: Buffer | string;
        /** Salt used to generate the contract's ID. Passed through to {@link Operation.createCustomContract}. Default: random. */
        salt?: Buffer | Uint8Array;
        /** The format used to decode `wasmHash`, if it's provided as a string. */
        format?: "hex" | "base64";
      }
  ): Promise<AssembledTransaction<T>> {
    return ContractClient.deploy(null, options)
  }
  constructor(public readonly options: ContractClientOptions) {
    super(
      new ContractSpec([ "AAAAAAAAAC9DdXJyZW50IGZlZSBjb25maWd1cmF0aW9uIGFzIGAodG9rZW4sIGFtb3VudClgLgAAAAADZmVlAAAAAAAAAAABAAAD7QAAAAIAAAPoAAAAEwAAAAs=",
        "AAAAAAAAABtGZXRjaCBhIHNpbmdsZSBlbnRyeSBieSBpZC4AAAAAA2dldAAAAAABAAAAAAAAAAJpZAAAAAAABAAAAAEAAAPpAAAH0AAAAA1Db250cmFjdEVudHJ5AAAAAAAH0AAAAA1SZWdpc3RyeUVycm9yAAAA",
        "AAAAAAAAAClQYWdpbmF0ZWQgbGlzdGluZyBvZiBlbnRyaWVzIGluIGlkIG9yZGVyLgAAAAAAAARsaXN0AAAAAgAAAAAAAAAFc3RhcnQAAAAAAAAEAAAAAAAAAAVsaW1pdAAAAAAAAAQAAAABAAAD6gAAB9AAAAANQ29udHJhY3RFbnRyeQAAAA==",
        "AAAAAAAAABZDdXJyZW50IGFkbWluIGFkZHJlc3MuAAAAAAAFYWRtaW4AAAAAAAAAAAAAAQAAA+kAAAATAAAH0AAAAA1SZWdpc3RyeUVycm9yAAAA",
        "AAAAAAAAACxOdW1iZXIgb2YgZW50cmllcyBldmVyIHJlZ2lzdGVyZWQgKG5leHQgaWQpLgAAAAVjb3VudAAAAAAAAAAAAAABAAAABA==",
        "AAAAAAAAADhVcGRhdGUgdGhlIG11dGFibGUgbWV0YWRhdGEgb2YgYW4gZW50cnkgdGhlIGNhbGxlciBvd25zLgAAAAZ1cGRhdGUAAAAAAAUAAAAAAAAABW93bmVyAAAAAAAAEwAAAAAAAAACaWQAAAAAAAQAAAAAAAAABG5hbWUAAAAQAAAAAAAAAApzb3VyY2VfdXJsAAAAAAAQAAAAAAAAAAl3YXNtX2hhc2gAAAAAAAPuAAAAIAAAAAEAAAPpAAAAAgAAB9AAAAANUmVnaXN0cnlFcnJvcgAAAA==",
        "AAAAAAAAAChBZG1pbi1vbmx5OiBjaGFuZ2UgdGhlIHJlZ2lzdHJhdGlvbiBmZWUuAAAAB3NldF9mZWUAAAAAAwAAAAAAAAAFYWRtaW4AAAAAAAATAAAAAAAAAAlmZWVfdG9rZW4AAAAAAAPoAAAAEwAAAAAAAAAKZmVlX2Ftb3VudAAAAAAACwAAAAEAAAPpAAAAAgAAB9AAAAANUmVnaXN0cnlFcnJvcgAAAA==",
        "AAAAAAAAAPtSZWdpc3RlciBhIGNvbnRyYWN0IGZvciBpbmRleGluZy4gUmV0dXJucyB0aGUgYXNzaWduZWQgZW50cnkgaWQuCgpJZiBhIGZlZSBpcyBjb25maWd1cmVkLCBgb3duZXJgIG11c3QgaGF2ZSBhdXRob3JpemVkIGEgU0FDIHRyYW5zZmVyIG9mCmBmZWVfYW1vdW50YCBvZiBgZmVlX3Rva2VuYCB0byB0aGUgcmVnaXN0cnkgYWRtaW4gKHRoaXMgaGFwcGVucyBhcyBwYXJ0Cm9mIGBvd25lcmAncyBhdXRob3JpemF0aW9uIGZvciB0aGlzIGNhbGwpLgAAAAAIcmVnaXN0ZXIAAAAFAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAAC2NvbnRyYWN0X2lkAAAAABMAAAAAAAAABG5hbWUAAAAQAAAAAAAAAApzb3VyY2VfdXJsAAAAAAAQAAAAAAAAAAl3YXNtX2hhc2gAAAAAAAPuAAAAIAAAAAEAAAPpAAAABAAAB9AAAAANUmVnaXN0cnlFcnJvcgAAAA==",
        "AAAAAAAAAPBJbml0aWFsaXplIHRoZSByZWdpc3RyeS4gQ2FuIG9ubHkgYmUgY2FsbGVkIG9uY2UuCgoqIGBhZG1pbmAgLSB0aGUgYWRkcmVzcyBhbGxvd2VkIHRvIGNoYW5nZSB0aGUgZmVlLgoqIGBmZWVfdG9rZW5gIC0gb3B0aW9uYWwgU0FDIHRva2VuIHVzZWQgdG8gY2hhcmdlIGEgcmVnaXN0cmF0aW9uIGZlZS4KKiBgZmVlX2Ftb3VudGAgLSBmZWUgYW1vdW50IGluIHRoZSB0b2tlbidzIHNtYWxsZXN0IHVuaXQgKDAgPSBmcmVlKS4AAAAKaW5pdGlhbGl6ZQAAAAAAAwAAAAAAAAAFYWRtaW4AAAAAAAATAAAAAAAAAAlmZWVfdG9rZW4AAAAAAAPoAAAAEwAAAAAAAAAKZmVlX2Ftb3VudAAAAAAACwAAAAEAAAPpAAAAAgAAB9AAAAANUmVnaXN0cnlFcnJvcgAAAA==",
        "AAAAAAAAADhFbmFibGUgb3IgZGlzYWJsZSBpbmRleGluZyBmb3IgYW4gZW50cnkgdGhlIGNhbGxlciBvd25zLgAAAApzZXRfYWN0aXZlAAAAAAADAAAAAAAAAAVvd25lcgAAAAAAABMAAAAAAAAAAmlkAAAAAAAEAAAAAAAAAAZhY3RpdmUAAAAAAAEAAAABAAAD6QAAAAIAAAfQAAAADVJlZ2lzdHJ5RXJyb3IAAAA=",
        "AAAAAAAAAC5UcmFuc2ZlciBvd25lcnNoaXAgb2YgYW4gZW50cnkgdG8gYG5ld19vd25lcmAuAAAAAAASdHJhbnNmZXJfb3duZXJzaGlwAAAAAAADAAAAAAAAAA1jdXJyZW50X293bmVyAAAAAAAAEwAAAAAAAAACaWQAAAAAAAQAAAAAAAAACW5ld19vd25lcgAAAAAAABMAAAABAAAD6QAAAAIAAAfQAAAADVJlZ2lzdHJ5RXJyb3IAAAA=",
        "AAAABAAAAM9FcnJvcnMgcmV0dXJuZWQgYnkgdGhlIFNvcm9iYW5TY29wZSBgcmVnaXN0cnlgIGNvbnRyYWN0LgoKVGhlIG51bWVyaWMgZGlzY3JpbWluYW50cyBhcmUgcGFydCBvZiB0aGUgcHVibGljIEFCSTogdGhlIGluZGV4ZXIgYW5kIHRoZQpUeXBlU2NyaXB0IGJpbmRpbmdzIHJlbHkgb24gdGhlbSwgc28gKipkbyBub3QgcmVudW1iZXIqKiBleGlzdGluZyB2YXJpYW50cy4AAAAAAAAAAA1SZWdpc3RyeUVycm9yAAAAAAAACwAAACVgaW5pdGlhbGl6ZWAgaGFzIG5vdCBiZWVuIGNhbGxlZCB5ZXQuAAAAAAAADk5vdEluaXRpYWxpemVkAAAAAAABAAAAIGBpbml0aWFsaXplYCB3YXMgYWxyZWFkeSBjYWxsZWQuAAAAEkFscmVhZHlJbml0aWFsaXplZAAAAAAAAgAAACVObyBlbnRyeSBleGlzdHMgZm9yIHRoZSByZXF1ZXN0ZWQgaWQuAAAAAAAACE5vdEZvdW5kAAAAAwAAADFUaGUgY2FsbGVyIGlzIG5vdCBhbGxvd2VkIHRvIHBlcmZvcm0gdGhpcyBhY3Rpb24uAAAAAAAADFVuYXV0aG9yaXplZAAAAAQAAAAZYG5hbWVgIG11c3Qgbm90IGJlIGVtcHR5LgAAAAAAAAlFbXB0eU5hbWUAAAAAAAAFAAAAImBuYW1lYCBleGNlZWRzIHRoZSBtYXhpbXVtIGxlbmd0aC4AAAAAAAtOYW1lVG9vTG9uZwAAAAAGAAAAKGBzb3VyY2VfdXJsYCBleGNlZWRzIHRoZSBtYXhpbXVtIGxlbmd0aC4AAAAKVXJpVG9vTG9uZwAAAAAABwAAADFUaGUgY2FsbGVyIGlzIG5vdCB0aGUgY3VycmVudCBvd25lciBvZiB0aGUgZW50cnkuAAAAAAAACE5vdE93bmVyAAAACAAAAC9UaGUgbmV3IG93bmVyIGlzIHRoZSBzYW1lIGFzIHRoZSBjdXJyZW50IG93bmVyLgAAAAAJU2FtZU93bmVyAAAAAAAACQAAADZUaGUgY29uZmlndXJlZCByZWdpc3RyYXRpb24gZmVlIGlzIGludmFsaWQgKG5lZ2F0aXZlKS4AAAAAAApJbnZhbGlkRmVlAAAAAAAKAAAAMEEgY291bnRlciBvciBpZCBhcml0aG1ldGljIG9wZXJhdGlvbiBvdmVyZmxvd2VkLgAAAAhPdmVyZmxvdwAAAAs=",
        "AAAABQAAACpFbWl0dGVkIHdoZW4gYW4gZXhpc3RpbmcgZW50cnkgaXMgdXBkYXRlZC4AAAAAAAAAAAAHVXBkYXRlZAAAAAACAAAACHJlZ2lzdHJ5AAAABnVwZGF0ZQAAAAAABwAAAAAAAAALY29udHJhY3RfaWQAAAAAEwAAAAEAAAAAAAAAAmlkAAAAAAAEAAAAAAAAAAAAAAAEbmFtZQAAABAAAAAAAAAAAAAAAApzb3VyY2VfdXJsAAAAAAAQAAAAAAAAAAAAAAAJd2FzbV9oYXNoAAAAAAAD7gAAACAAAAAAAAAAAAAAABF1cGRhdGVkX2F0X2xlZGdlcgAAAAAAAAQAAAAAAAAAAAAAAAZhY3RpdmUAAAAAAAEAAAAAAAAAAg==",
        "AAAABQAAADRFbWl0dGVkIHdoZW4gdGhlIGFkbWluIGNoYW5nZXMgdGhlIHJlZ2lzdHJhdGlvbiBmZWUuAAAAAAAAAApGZWVDaGFuZ2VkAAAAAAACAAAACHJlZ2lzdHJ5AAAAA2ZlZQAAAAACAAAAAAAAAAlmZWVfdG9rZW4AAAAAAAPoAAAAEwAAAAAAAAAAAAAACmZlZV9hbW91bnQAAAAAAAsAAAAAAAAAAg==",
        "AAAABQAAADBFbWl0dGVkIHdoZW4gYSBuZXcgY29udHJhY3QgZW50cnkgaXMgcmVnaXN0ZXJlZC4AAAAAAAAAClJlZ2lzdGVyZWQAAAAAAAIAAAAIcmVnaXN0cnkAAAAIcmVnaXN0ZXIAAAAIAAAAQkFkZHJlc3Mgb2YgdGhlIGNvbnRyYWN0IGJlaW5nIGluZGV4ZWQgKHRvcGljIHNvIGl0IGlzIGZpbHRlcmFibGUpLgAAAAAAC2NvbnRyYWN0X2lkAAAAABMAAAABAAAAAAAAAAJpZAAAAAAABAAAAAAAAAAAAAAABW93bmVyAAAAAAAAEwAAAAAAAAAAAAAABG5hbWUAAAAQAAAAAAAAAAAAAAAKc291cmNlX3VybAAAAAAAEAAAAAAAAAAAAAAACXdhc21faGFzaAAAAAAAA+4AAAAgAAAAAAAAAAAAAAAUcmVnaXN0ZXJlZF9hdF9sZWRnZXIAAAAEAAAAAAAAAAAAAAAGYWN0aXZlAAAAAAABAAAAAAAAAAI=",
        "AAAABQAAAC5FbWl0dGVkIG9uY2Ugd2hlbiB0aGUgY29udHJhY3QgaXMgaW5pdGlhbGl6ZWQuAAAAAAAAAAAAC0luaXRpYWxpemVkAAAAAAIAAAAIcmVnaXN0cnkAAAAEaW5pdAAAAAMAAAAAAAAABWFkbWluAAAAAAAAEwAAAAAAAAAAAAAACWZlZV90b2tlbgAAAAAAA+gAAAATAAAAAAAAAAAAAAAKZmVlX2Ftb3VudAAAAAAACwAAAAAAAAAC",
        "AAAABQAAADJFbWl0dGVkIHdoZW4gb3duZXJzaGlwIG9mIGFuIGVudHJ5IGlzIHRyYW5zZmVycmVkLgAAAAAAAAAAABRPd25lcnNoaXBUcmFuc2ZlcnJlZAAAAAIAAAAIcmVnaXN0cnkAAAAIdHJhbnNmZXIAAAAEAAAAAAAAAAtjb250cmFjdF9pZAAAAAATAAAAAQAAAAAAAAACaWQAAAAAAAQAAAAAAAAAAAAAAARmcm9tAAAAEwAAAAAAAAAAAAAAAnRvAAAAAAATAAAAAAAAAAI=",
        "AAAAAQAAAElBIGRlY29kZWQsIGluZGV4ZXItZnJpZW5kbHkgZGVzY3JpcHRpb24gb2YgYSByZWdpc3RlcmVkIFNvcm9iYW4gY29udHJhY3QuAAAAAAAAAAAAAA1Db250cmFjdEVudHJ5AAAAAAAACQAAADVXaGV0aGVyIHRoZSBlbnRyeSBpcyBhY3RpdmUgKGluZGV4ZXIgc2hvdWxkIHBvbGwgaXQpLgAAAAAAAAZhY3RpdmUAAAAAAAEAAAAjVGhlIFNvcm9iYW4gY29udHJhY3QgYmVpbmcgaW5kZXhlZC4AAAAAC2NvbnRyYWN0X2lkAAAAABMAAAAmTW9ub3RvbmljIGlkIGFzc2lnbmVkIG9uIHJlZ2lzdHJhdGlvbi4AAAAAAAJpZAAAAAAABAAAABxIdW1hbiByZWFkYWJsZSBkaXNwbGF5IG5hbWUuAAAABG5hbWUAAAAQAAAAOUFkZHJlc3MgdGhhdCBvd25zIChhbmQgbWF5IHVwZGF0ZSAvIHRyYW5zZmVyKSB0aGlzIGVudHJ5LgAAAAAAAAVvd25lcgAAAAAAABMAAAAvTGVkZ2VyIHNlcXVlbmNlIGF0IHdoaWNoIHRoZSBlbnRyeSB3YXMgY3JlYXRlZC4AAAAAFHJlZ2lzdGVyZWRfYXRfbGVkZ2VyAAAABAAAADRVUkwgdG8gdGhlIGNvbnRyYWN0J3Mgc291cmNlIGNvZGUgKHJlcG8sIGdpc3QsIC4uLikuAAAACnNvdXJjZV91cmwAAAAAABAAAAAlTGVkZ2VyIHNlcXVlbmNlIG9mIHRoZSBsYXN0IGB1cGRhdGVgLgAAAAAAABF1cGRhdGVkX2F0X2xlZGdlcgAAAAAAAAQAAAA2Q2xhaW1lZCBXYXNtIGhhc2ggb2YgdGhlIGRlcGxveWVkIGNvbnRyYWN0IGV4ZWN1dGFibGUuAAAAAAAJd2FzbV9oYXNoAAAAAAAD7gAAACA=" ]),
      options
    )
  }
  public readonly fromJSON = {
    fee: this.txFromJSON<readonly [Option<string>, i128]>,
        get: this.txFromJSON<Result<ContractEntry>>,
        list: this.txFromJSON<Array<ContractEntry>>,
        admin: this.txFromJSON<Result<string>>,
        count: this.txFromJSON<u32>,
        update: this.txFromJSON<Result<void>>,
        set_fee: this.txFromJSON<Result<void>>,
        register: this.txFromJSON<Result<u32>>,
        initialize: this.txFromJSON<Result<void>>,
        set_active: this.txFromJSON<Result<void>>,
        transfer_ownership: this.txFromJSON<Result<void>>
  }
}