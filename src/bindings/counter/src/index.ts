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
    contractId: "CC44KTUVSOBTO24OXDAHLYAWLFIXBRQZVWYEG4FMBWPUZ3M55BJ2XASJ",
  }
} as const







export const CounterError = {
  /**
   * Adding would exceed `i128::MAX`.
   */
  1: {message:"Overflow"},
  /**
   * Subtracting would drop below `i128::MIN`.
   */
  2: {message:"Underflow"},
  /**
   * The supplied label is longer than [`MAX_LABEL_LEN`].
   */
  3: {message:"LabelTooLong"}
}

export interface Client {
  /**
   * Construct and simulate a get transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Read the current counter value.
   */
  get: (options?: MethodOptions) => Promise<AssembledTransaction<i128>>

  /**
   * Construct and simulate a set transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Set the counter to an absolute value.
   */
  set: ({number}: {number: i128}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a reset transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Reset the counter to zero.
   */
  reset: (options?: MethodOptions) => Promise<AssembledTransaction<null>>

  /**
   * Construct and simulate a decrement transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Decrement the counter by one and return the new value.
   */
  decrement: (options?: MethodOptions) => Promise<AssembledTransaction<Result<i128>>>

  /**
   * Construct and simulate a get_label transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Read the current label, if any.
   */
  get_label: (options?: MethodOptions) => Promise<AssembledTransaction<Option<string>>>

  /**
   * Construct and simulate a increment transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Increment the counter by one and return the new value.
   */
  increment: (options?: MethodOptions) => Promise<AssembledTransaction<Result<i128>>>

  /**
   * Construct and simulate a set_label transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Attach a human readable label (emits a `String` payload).
   */
  set_label: ({label}: {label: string}, options?: MethodOptions) => Promise<AssembledTransaction<Result<void>>>

  /**
   * Construct and simulate a increment_by transaction. Returns an `AssembledTransaction` object which will have a `result` field containing the result of the simulation. If this transaction changes contract state, you will need to call `signAndSend()` on the returned object.
   * Increment the counter by an arbitrary (possibly negative) amount.
   */
  increment_by: ({by}: {by: i128}, options?: MethodOptions) => Promise<AssembledTransaction<Result<i128>>>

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
      new ContractSpec([ "AAAAAAAAAB9SZWFkIHRoZSBjdXJyZW50IGNvdW50ZXIgdmFsdWUuAAAAAANnZXQAAAAAAAAAAAEAAAAL",
        "AAAAAAAAACVTZXQgdGhlIGNvdW50ZXIgdG8gYW4gYWJzb2x1dGUgdmFsdWUuAAAAAAAAA3NldAAAAAABAAAAAAAAAAZudW1iZXIAAAAAAAsAAAABAAAD6QAAAAIAAAfQAAAADENvdW50ZXJFcnJvcg==",
        "AAAAAAAAABpSZXNldCB0aGUgY291bnRlciB0byB6ZXJvLgAAAAAABXJlc2V0AAAAAAAAAAAAAAA=",
        "AAAABQAAAC1BIGBTdHJpbmdgIHBheWxvYWQgZW5jb2RlZCBhcyBhIHNpbmdsZSB2YWx1ZS4AAAAAAAAAAAAABUxhYmVsAAAAAAAAAgAAAAdjb3VudGVyAAAAAAVsYWJlbAAAAAAAAAEAAAAAAAAABWxhYmVsAAAAAAAAEAAAAAAAAAAA",
        "AAAABQAAAC1BbiBlbXB0eSBwYXlsb2FkIChlbmNvZGVkIGFzIGFuIGVtcHR5IGBWZWNgKS4AAAAAAAAAAAAABVJlc2V0AAAAAAAAAgAAAAdjb3VudGVyAAAAAAVyZXNldAAAAAAAAAAAAAAB",
        "AAAABQAAADBBIGJhcmUgYGkxMjhgIHBheWxvYWQgZW5jb2RlZCBhcyBhIHNpbmdsZSB2YWx1ZS4AAAAAAAAACFNldFZhbHVlAAAAAgAAAAdjb3VudGVyAAAAAANzZXQAAAAAAQAAAAAAAAAGbnVtYmVyAAAAAAALAAAAAAAAAAA=",
        "AAAAAAAAADZEZWNyZW1lbnQgdGhlIGNvdW50ZXIgYnkgb25lIGFuZCByZXR1cm4gdGhlIG5ldyB2YWx1ZS4AAAAAAAlkZWNyZW1lbnQAAAAAAAAAAAAAAQAAA+kAAAALAAAH0AAAAAxDb3VudGVyRXJyb3I=",
        "AAAAAAAAAB9SZWFkIHRoZSBjdXJyZW50IGxhYmVsLCBpZiBhbnkuAAAAAAlnZXRfbGFiZWwAAAAAAAAAAAAAAQAAA+gAAAAQ",
        "AAAAAAAAADZJbmNyZW1lbnQgdGhlIGNvdW50ZXIgYnkgb25lIGFuZCByZXR1cm4gdGhlIG5ldyB2YWx1ZS4AAAAAAAlpbmNyZW1lbnQAAAAAAAAAAAAAAQAAA+kAAAALAAAH0AAAAAxDb3VudGVyRXJyb3I=",
        "AAAAAAAAADlBdHRhY2ggYSBodW1hbiByZWFkYWJsZSBsYWJlbCAoZW1pdHMgYSBgU3RyaW5nYCBwYXlsb2FkKS4AAAAAAAAJc2V0X2xhYmVsAAAAAAAAAQAAAAAAAAAFbGFiZWwAAAAAAAAQAAAAAQAAA+kAAAACAAAH0AAAAAxDb3VudGVyRXJyb3I=",
        "AAAABQAAADJUd28tdmFsdWUgYChvbGQsIG5ldylgIHBheWxvYWQgZW5jb2RlZCBhcyBhIGBWZWNgLgAAAAAAAAAAAAlEZWNyZW1lbnQAAAAAAAACAAAAB2NvdW50ZXIAAAAACWRlY3JlbWVudAAAAAAAAAIAAAAAAAAAA29sZAAAAAALAAAAAAAAAAAAAAADbmV3AAAAAAsAAAAAAAAAAQ==",
        "AAAABQAAADJUd28tdmFsdWUgYChvbGQsIG5ldylgIHBheWxvYWQgZW5jb2RlZCBhcyBhIGBWZWNgLgAAAAAAAAAAAAlJbmNyZW1lbnQAAAAAAAACAAAAB2NvdW50ZXIAAAAACWluY3JlbWVudAAAAAAAAAIAAAAAAAAAA29sZAAAAAALAAAAAAAAAAAAAAADbmV3AAAAAAsAAAAAAAAAAQ==",
        "AAAABQAAADhUaHJlZS12YWx1ZSBgKG9sZCwgbmV3LCBieSlgIHBheWxvYWQgZW5jb2RlZCBhcyBhIGBWZWNgLgAAAAAAAAALSW5jcmVtZW50QnkAAAAAAgAAAAdjb3VudGVyAAAAAAdpbmNyX2J5AAAAAAMAAAAAAAAAA29sZAAAAAALAAAAAAAAAAAAAAADbmV3AAAAAAsAAAAAAAAAAAAAAAJieQAAAAAACwAAAAAAAAAB",
        "AAAABAAAAAAAAAAAAAAADENvdW50ZXJFcnJvcgAAAAMAAAAgQWRkaW5nIHdvdWxkIGV4Y2VlZCBgaTEyODo6TUFYYC4AAAAIT3ZlcmZsb3cAAAABAAAAKVN1YnRyYWN0aW5nIHdvdWxkIGRyb3AgYmVsb3cgYGkxMjg6Ok1JTmAuAAAAAAAACVVuZGVyZmxvdwAAAAAAAAIAAAA0VGhlIHN1cHBsaWVkIGxhYmVsIGlzIGxvbmdlciB0aGFuIFtgTUFYX0xBQkVMX0xFTmBdLgAAAAxMYWJlbFRvb0xvbmcAAAAD",
        "AAAAAAAAAEFJbmNyZW1lbnQgdGhlIGNvdW50ZXIgYnkgYW4gYXJiaXRyYXJ5IChwb3NzaWJseSBuZWdhdGl2ZSkgYW1vdW50LgAAAAAAAAxpbmNyZW1lbnRfYnkAAAABAAAAAAAAAAJieQAAAAAACwAAAAEAAAPpAAAACwAAB9AAAAAMQ291bnRlckVycm9y" ]),
      options
    )
  }
  public readonly fromJSON = {
    get: this.txFromJSON<i128>,
        set: this.txFromJSON<Result<void>>,
        reset: this.txFromJSON<null>,
        decrement: this.txFromJSON<Result<i128>>,
        get_label: this.txFromJSON<Option<string>>,
        increment: this.txFromJSON<Result<i128>>,
        set_label: this.txFromJSON<Result<void>>,
        increment_by: this.txFromJSON<Result<i128>>
  }
}