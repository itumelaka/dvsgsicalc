var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// ../record.mjs
var recordFields = [
  "date",
  "id",
  "breed",
  "age",
  "officer",
  "location",
  "body",
  "left",
  "right",
  "total",
  "gsi",
  "category",
  "savedAt"
];
var recordHeaders = [
  "Tarikh Pemeriksaan",
  "ID Ayam",
  "Baka",
  "Umur (Bulan)",
  "Nama Pegawai",
  "Lokasi / Ladang",
  "Berat Badan (g)",
  "Testis Kiri (g)",
  "Testis Kanan (g)",
  "Jumlah Testis (g)",
  "GSI (%)",
  "Kategori GSI",
  "Tarikh Rekod"
];
function numberInput(value) {
  if (typeof value === "number") return value;
  return typeof value === "string" && value.trim() !== "" ? Number(value) : NaN;
}
function measures(body, left, right) {
  const [b, l, r] = [body, left, right].map(numberInput);
  const total = l + r;
  if (![b, l, r].every(Number.isFinite) || b <= 0 || l < 0 || r < 0 || total > b) {
    return null;
  }
  return { b, l, r, total, gsi: total / b * 100 };
}
var defaultRange = { min: 0.3, max: 1.1 };
function category(gsi, { min, max } = defaultRange) {
  if (gsi < min) return "BAWAH JULAT RUJUKAN";
  return gsi <= max ? "DALAM JULAT RUJUKAN" : "ATAS JULAT RUJUKAN";
}
function csvCell(value) {
  let text = String(value ?? "");
  if (/^[\t\r\n]|^\s*[=+@\-＝＋＠－]/u.test(text)) text = "'" + text;
  return '"' + text.replaceAll('"', '""') + '"';
}
function recordsCsv(records) {
  const rows = records.map((record) => {
    const weights = measures(record.body, record.left, record.right);
    const gsi = numberInput(record.gsi);
    const values = {
      ...record,
      total: record.total ?? weights?.total.toFixed(2),
      category: record.category ?? (Number.isFinite(gsi) ? category(gsi) : "")
    };
    return recordFields.map((field) => csvCell(values[field])).join(",");
  });
  return "\uFEFF" + [recordHeaders.map(csvCell).join(","), ...rows].join("\r\n");
}

// node_modules/jose/dist/webapi/lib/buffer_utils.js
var encoder = new TextEncoder();
var decoder = new TextDecoder();
var strictDecoder = new TextDecoder("utf-8", { fatal: true });
var UINT32_RANGE = 2 ** 32;
function concat(...buffers) {
  const size = buffers.reduce((acc, { length }) => acc + length, 0), buf = new Uint8Array(size);
  let i = 0;
  for (const buffer of buffers)
    buf.set(buffer, i), i += buffer.length;
  return buf;
}
var NON_ASCII = /[^\x00-\x7f]/;
function encode(string) {
  if (typeof string == "string" && string.length >= 128) {
    if (NON_ASCII.test(string))
      throw new TypeError("non-ASCII string encountered in encode()");
    return encoder.encode(string);
  }
  const bytes = new Uint8Array(string.length);
  for (let i = 0; i < string.length; i++) {
    const code = string.charCodeAt(i);
    if (code > 127)
      throw new TypeError("non-ASCII string encountered in encode()");
    bytes[i] = code;
  }
  return bytes;
}
function encodeBase64(input, url = false) {
  if (Uint8Array.prototype.toBase64)
    return input.toBase64({ alphabet: url ? "base64url" : "base64", omitPadding: url });
  const CHUNK_SIZE = 32768, arr = [];
  for (let i = 0; i < input.length; i += CHUNK_SIZE)
    arr.push(String.fromCharCode.apply(null, input.subarray(i, i + CHUNK_SIZE)));
  const encoded = btoa(arr.join(""));
  return url ? encoded.replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_") : encoded;
}
function decodeBase64(encoded, url = false) {
  if (Uint8Array.fromBase64)
    return Uint8Array.fromBase64(encoded, { alphabet: url ? "base64url" : "base64" });
  if (url) {
    if (encoded.includes("+") || encoded.includes("/"))
      throw new TypeError("Invalid base64url");
    encoded = encoded.replace(/-/g, "+").replace(/_/g, "/");
  }
  const binary = atob(encoded), bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++)
    bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// node_modules/jose/dist/webapi/util/errors.js
var errors_exports = {};
__export(errors_exports, {
  JOSEAlgNotAllowed: () => JOSEAlgNotAllowed,
  JOSEError: () => JOSEError,
  JOSENotSupported: () => JOSENotSupported,
  JWEDecryptionFailed: () => JWEDecryptionFailed,
  JWEInvalid: () => JWEInvalid,
  JWKInvalid: () => JWKInvalid,
  JWKSInvalid: () => JWKSInvalid,
  JWKSMultipleMatchingKeys: () => JWKSMultipleMatchingKeys,
  JWKSNoMatchingKey: () => JWKSNoMatchingKey,
  JWKSTimeout: () => JWKSTimeout,
  JWSInvalid: () => JWSInvalid,
  JWSSignatureVerificationFailed: () => JWSSignatureVerificationFailed,
  JWTClaimValidationFailed: () => JWTClaimValidationFailed,
  JWTExpired: () => JWTExpired,
  JWTInvalid: () => JWTInvalid
});
var JOSEError = class extends Error {
  static code = "ERR_JOSE_GENERIC";
  code = "ERR_JOSE_GENERIC";
  constructor(message2, options) {
    super(message2, options), this.name = this.constructor.name, Error.captureStackTrace?.(this, this.constructor);
  }
};
var JWTClaimValidationFailed = class extends JOSEError {
  static code = "ERR_JWT_CLAIM_VALIDATION_FAILED";
  code = "ERR_JWT_CLAIM_VALIDATION_FAILED";
  claim;
  reason;
  payload;
  constructor(message2, payload, claim = "unspecified", reason = "unspecified") {
    super(message2, { cause: { claim, reason, payload } }), this.claim = claim, this.reason = reason, this.payload = payload;
  }
};
var JWTExpired = class extends JOSEError {
  static code = "ERR_JWT_EXPIRED";
  code = "ERR_JWT_EXPIRED";
  claim;
  reason;
  payload;
  constructor(message2, payload, claim = "unspecified", reason = "unspecified") {
    super(message2, { cause: { claim, reason, payload } }), this.claim = claim, this.reason = reason, this.payload = payload;
  }
};
var JOSEAlgNotAllowed = class extends JOSEError {
  static code = "ERR_JOSE_ALG_NOT_ALLOWED";
  code = "ERR_JOSE_ALG_NOT_ALLOWED";
};
var JOSENotSupported = class extends JOSEError {
  static code = "ERR_JOSE_NOT_SUPPORTED";
  code = "ERR_JOSE_NOT_SUPPORTED";
};
var JWEDecryptionFailed = class extends JOSEError {
  static code = "ERR_JWE_DECRYPTION_FAILED";
  code = "ERR_JWE_DECRYPTION_FAILED";
  constructor(message2 = "decryption operation failed", options) {
    super(message2, options);
  }
};
var JWEInvalid = class extends JOSEError {
  static code = "ERR_JWE_INVALID";
  code = "ERR_JWE_INVALID";
};
var JWSInvalid = class extends JOSEError {
  static code = "ERR_JWS_INVALID";
  code = "ERR_JWS_INVALID";
};
var JWTInvalid = class extends JOSEError {
  static code = "ERR_JWT_INVALID";
  code = "ERR_JWT_INVALID";
};
var JWKInvalid = class extends JOSEError {
  static code = "ERR_JWK_INVALID";
  code = "ERR_JWK_INVALID";
};
var JWKSInvalid = class extends JOSEError {
  static code = "ERR_JWKS_INVALID";
  code = "ERR_JWKS_INVALID";
};
var JWKSNoMatchingKey = class extends JOSEError {
  static code = "ERR_JWKS_NO_MATCHING_KEY";
  code = "ERR_JWKS_NO_MATCHING_KEY";
  constructor(message2 = "no applicable key found in the JSON Web Key Set", options) {
    super(message2, options);
  }
};
var JWKSMultipleMatchingKeys = class extends JOSEError {
  [Symbol.asyncIterator] = async function* () {
  };
  static code = "ERR_JWKS_MULTIPLE_MATCHING_KEYS";
  code = "ERR_JWKS_MULTIPLE_MATCHING_KEYS";
  constructor(message2 = "multiple matching keys found in the JSON Web Key Set", options) {
    super(message2, options);
  }
};
var JWKSTimeout = class extends JOSEError {
  static code = "ERR_JWKS_TIMEOUT";
  code = "ERR_JWKS_TIMEOUT";
  constructor(message2 = "request timed out", options) {
    super(message2, options);
  }
};
var JWSSignatureVerificationFailed = class extends JOSEError {
  static code = "ERR_JWS_SIGNATURE_VERIFICATION_FAILED";
  code = "ERR_JWS_SIGNATURE_VERIFICATION_FAILED";
  constructor(message2 = "signature verification failed", options) {
    super(message2, options);
  }
};

// node_modules/jose/dist/webapi/util/base64url.js
var invalid = "The input to be decoded is not correctly encoded.";
function decode(input) {
  try {
    return decodeBase64(typeof input == "string" ? input : decoder.decode(input), true);
  } catch (cause) {
    throw new TypeError(invalid, { cause });
  }
}
function encode2(input) {
  return encodeBase64(typeof input == "string" ? encoder.encode(input) : input, true);
}

// node_modules/jose/dist/webapi/lib/validate.js
function isObject(input) {
  if (typeof input != "object" || input === null || Object.prototype.toString.call(input) !== "[object Object]")
    return false;
  const prototype = Object.getPrototypeOf(input);
  return prototype === null || Object.getPrototypeOf(prototype) === null;
}
function isJwkSet(input) {
  return isObject(input) && Array.isArray(input.keys) && Array.from(input.keys).every(isObject);
}
function isDisjoint(...headers) {
  const parameters = /* @__PURE__ */ new Set();
  for (const header of headers)
    if (header)
      for (const parameter of Object.keys(header)) {
        if (parameters.has(parameter))
          return false;
        parameters.add(parameter);
      }
  return true;
}
function assertNotSet(value, name) {
  if (value !== void 0)
    throw new TypeError(`${name} can only be called once`);
}
function decodeBase64url(value, label, ErrorClass) {
  try {
    return decode(value);
  } catch (cause) {
    throw new ErrorClass(`Failed to base64url decode the ${label}`, { cause });
  }
}
function encodeAsciiMember(value, label, ErrorClass) {
  try {
    return encode(value);
  } catch (cause) {
    throw new ErrorClass(`The ${label} is not a valid base64url string`, { cause });
  }
}
function parseJoseHeader(encodedProtectedHeader, ErrorClass, message2) {
  let parsed;
  try {
    parsed = JSON.parse(strictDecoder.decode(decode(encodedProtectedHeader)));
  } catch (cause) {
    throw new ErrorClass(message2, { cause });
  }
  if (!isObject(parsed))
    throw new ErrorClass(message2);
  return parsed;
}
var JWS_RECOGNIZED = { __proto__: null, b64: true };
function validateAlgorithms(option, algorithms) {
  if (algorithms !== void 0 && (!Array.isArray(algorithms) || algorithms.some((s) => typeof s != "string")))
    throw new TypeError(`"${option}" option must be an array of strings`);
  return algorithms === void 0 ? void 0 : new Set(algorithms);
}
function validateCritDuplicates(Err, protectedHeader) {
  const { crit } = protectedHeader ?? {};
  if (Array.isArray(crit) && new Set(crit).size !== crit.length)
    throw new Err('"crit" (Critical) Header Parameter MUST NOT contain duplicate values');
}
function validateCrit(Err, recognizedDefault, recognizedOption, protectedHeader, joseHeader) {
  if (joseHeader.crit !== void 0 && protectedHeader?.crit === void 0)
    throw new Err('"crit" (Critical) Header Parameter MUST be integrity protected');
  if (!protectedHeader || protectedHeader.crit === void 0)
    return [];
  if (!Array.isArray(protectedHeader.crit) || protectedHeader.crit.length === 0 || protectedHeader.crit.some((input) => typeof input != "string" || input.length === 0))
    throw new Err('"crit" (Critical) Header Parameter MUST be an array of non-empty strings when present');
  const recognized = recognizedOption === void 0 ? recognizedDefault : { __proto__: null, ...recognizedOption, ...recognizedDefault };
  for (const parameter of protectedHeader.crit) {
    if (!(parameter in recognized))
      throw new JOSENotSupported(`Extension Header Parameter "${parameter}" is not recognized`);
    if (!Object.hasOwn(joseHeader, parameter) || joseHeader[parameter] === void 0)
      throw new Err(`Extension Header Parameter "${parameter}" is missing`);
    if (recognized[parameter] && (!Object.hasOwn(protectedHeader, parameter) || protectedHeader[parameter] === void 0))
      throw new Err(`Extension Header Parameter "${parameter}" MUST be integrity protected`);
  }
  return protectedHeader.crit;
}
function validateB64(protectedHeader, extensions) {
  if (extensions.includes("b64")) {
    const b64 = protectedHeader.b64;
    if (typeof b64 != "boolean")
      throw new JWSInvalid('The "b64" (base64url-encode payload) Header Parameter must be a boolean');
    return b64;
  }
  return true;
}
function serializeJoseHeader(Err, header) {
  let serialized, parsed;
  try {
    serialized = JSON.stringify(header), parsed = JSON.parse(serialized);
  } catch (cause) {
    throw new Err("JOSE Header is not valid JSON", { cause });
  }
  if (!isObject(parsed))
    throw new Err("JOSE Header is not a JSON object");
  return [parsed, serialized];
}

// node_modules/jose/dist/webapi/lib/key.js
var tag = (key) => key[Symbol.toStringTag];
var jwkMatchesOp = (entry, key, usage) => {
  const { alg } = entry;
  if (key.use !== void 0) {
    const expected = usage === "sign" || usage === "verify" ? "sig" : "enc";
    if (key.use !== expected)
      throw new TypeError(`Invalid key for this operation, its "use" must be "${expected}" when present`);
  }
  if (key.kty === "AKP" && key.alg === void 0)
    throw new TypeError('missing "alg" (Algorithm) Parameter value');
  if (key.alg !== void 0 && key.alg !== alg)
    throw new TypeError(`Invalid key for this operation, its "alg" must be "${alg}" when present`);
  if (Array.isArray(key.key_ops)) {
    const expectedKeyOp = usage === "encrypt" || usage === "decrypt" ? entry.ops?.[usage === "encrypt" ? 0 : 1] : usage;
    if (expectedKeyOp && !key.key_ops.includes(expectedKeyOp))
      throw new TypeError(`Invalid key for this operation, its "key_ops" must include "${expectedKeyOp}" when present`);
  }
};
async function prepareKey(entry, key, usage) {
  const { alg, secret } = entry, requiresPrivateKey = usage === "decrypt" || usage === "sign";
  if (secret && key instanceof Uint8Array)
    return key;
  let normalized, keyObject;
  if (isObject(key)) {
    if (normalized = normalizeJwk(key), typeof normalized.kty != "string")
      throw invalidKeyType(alg, key, secret);
    if (!(secret ? normalized.kty === "oct" && typeof normalized.k == "string" : normalized.kty !== "oct" && (requiresPrivateKey ? normalized.kty === "AKP" && typeof normalized.priv == "string" || typeof normalized.d == "string" : normalized.d === void 0 && normalized.priv === void 0)))
      throw new TypeError(secret ? 'JSON Web Key for symmetric algorithms must have JWK "kty" (Key Type) equal to "oct" and the JWK "k" (Key Value) present' : `JSON Web Key for this operation must be a ${requiresPrivateKey ? "private" : "public"} JWK`);
    if (jwkMatchesOp(entry, normalized, usage), normalized.kty === "oct")
      return decode(normalized.k);
    if (!Object.isFrozen(key)) {
      const { key_ops } = key;
      Array.isArray(key_ops) && Object.freeze(key_ops), Object.freeze(key);
    }
  } else {
    if (!isKeyLike(key))
      throw invalidKeyType(alg, key, secret);
    const expectedType = secret ? "secret" : requiresPrivateKey ? "private" : "public";
    if (key.type !== expectedType && (secret || ["secret", "public", "private"].includes(key.type)))
      throw new TypeError(`${tag(key)} instances must be of type "${expectedType}" for the ${alg} algorithm`);
    if (isCryptoKey(key))
      return key;
    if (keyObject = key, keyObject.type === "secret")
      return keyObject.export();
  }
  cache ||= /* @__PURE__ */ new WeakMap();
  const cacheKey = key;
  let cached = cache.get(cacheKey);
  if (cached?.[alg])
    return cached[alg];
  if (cached || cache.set(cacheKey, cached = {}), keyObject && typeof keyObject.toCryptoKey == "function") {
    const isPublic = keyObject.type === "public", crv = nist[keyObject.asymmetricKeyDetails?.namedCurve], params = entry.resolve?.({ crv, asymmetricKeyType: keyObject.asymmetricKeyType }) ?? entry.subtle;
    return cached[alg] = keyObject.toCryptoKey(params, isPublic, entry.usages[isPublic ? 0 : 1]);
  }
  return normalized ??= keyObject.export({ format: "jwk" }), normalized.alg = alg, cached[alg] = await jwkToKey(entry, normalized);
}
var cache;
var nist = {
  __proto__: null,
  prime256v1: "P-256",
  secp384r1: "P-384",
  secp521r1: "P-521"
};
var isCryptoKey = (key) => {
  if (key?.[Symbol.toStringTag] === "CryptoKey")
    return true;
  try {
    return key instanceof CryptoKey;
  } catch {
    return false;
  }
};
var isKeyObject = (key) => key?.[Symbol.toStringTag] === "KeyObject";
var isKeyLike = (key) => isCryptoKey(key) || isKeyObject(key);
function message(msg, actual, ...types) {
  if (types.length > 2) {
    const last = types.pop();
    msg += `one of type ${types.join(", ")}, or ${last}.`;
  } else types.length === 2 ? msg += `one of type ${types[0]} or ${types[1]}.` : msg += `of type ${types[0]}.`;
  return actual == null ? msg += ` Received ${actual}` : typeof actual == "function" && actual.name ? msg += ` Received function ${actual.name}` : typeof actual == "object" && actual != null && actual.constructor?.name && (msg += ` Received an instance of ${actual.constructor.name}`), msg;
}
function invalidKeyType(alg, actual, secret) {
  const types = ["CryptoKey", "KeyObject", "JSON Web Key"];
  return secret && types.push("Uint8Array"), new TypeError(message(`Key for the ${alg} algorithm must be `, actual, ...types));
}
var unusable = (name, prop = "algorithm.name") => new TypeError(`CryptoKey does not support this operation, its ${prop} must be ${name}`);
function checkUsage(key, usage) {
  if (usage && !key.usages.includes(usage))
    throw new TypeError(`CryptoKey does not support this operation, its usages must include ${usage}.`);
}
function checkModulusLength(alg, key) {
  const { modulusLength } = key.algorithm;
  if (typeof modulusLength != "number" || modulusLength < 2048)
    throw new TypeError(`${alg} requires key modulusLength to be 2048 bits or larger`);
}
function checkCryptoKey(key, expected, usage) {
  const algorithm = key.algorithm;
  if (algorithm.name !== expected.name)
    throw unusable(expected.name);
  if (expected.hash && algorithm.hash?.name !== expected.hash)
    throw unusable(expected.hash, "algorithm.hash");
  if (expected.namedCurve && algorithm.namedCurve !== expected.namedCurve)
    throw unusable(expected.namedCurve, "algorithm.namedCurve");
  if (expected.length !== void 0 && algorithm.length !== expected.length)
    throw unusable(expected.length, "algorithm.length");
  checkUsage(key, usage);
}
function snapshotJwk(jwk) {
  return { __proto__: null, ...jwk };
}
function normalizeJwk(jwk) {
  const normalized = snapshotJwk(jwk);
  if (normalized.ext !== void 0 && typeof normalized.ext != "boolean")
    throw new TypeError('"ext" (Extractable) Parameter must be a boolean');
  if (normalized.key_ops !== void 0) {
    const value = normalized.key_ops, keyOps = Array.isArray(value) ? [...value] : void 0;
    if (!keyOps || keyOps.some((operation) => typeof operation != "string") || new Set(keyOps).size !== keyOps.length)
      throw new TypeError('"key_ops" (Key Operations) Parameter must be an array of unique strings');
    normalized.key_ops = keyOps;
  }
  return normalized;
}
function validateExtractableOption(extractable) {
  if (extractable !== void 0 && typeof extractable != "boolean")
    throw new TypeError('"extractable" option must be a boolean');
  return extractable;
}
async function jwkToKey(entry, jwk, extractable) {
  if (!entry.kty.includes(jwk.kty))
    throw new JOSENotSupported('Invalid or unsupported JWK "alg" (Algorithm) Parameter value');
  const algorithm = entry.resolve?.({ kty: jwk.kty, crv: jwk.crv }) ?? entry.subtle, isPrivate = !!(jwk.d || jwk.priv), keyData = { ...jwk, ext: extractable ?? jwk.ext };
  return keyData.kty !== "AKP" && delete keyData.alg, delete keyData.use, crypto.subtle.importKey("jwk", keyData, algorithm, keyData.ext ?? !isPrivate, jwk.key_ops ?? entry.usages[isPrivate ? 1 : 0]);
}
async function rawKey(key, expected, usage, extractable = false) {
  return key instanceof Uint8Array && (key = await crypto.subtle.importKey("raw", key, expected, extractable, [usage])), checkCryptoKey(key, expected, usage), key;
}

// node_modules/jose/dist/webapi/lib/key_descriptor.js
function table(entries) {
  const out = { __proto__: null };
  for (const alg in entries)
    out[alg] = { ...entries[alg], alg };
  return out;
}

// node_modules/jose/dist/webapi/lib/jwe_algorithms.js
var wrap = [
  ["encrypt", "wrapKey"],
  ["decrypt", "unwrapKey"]
];
var derive = [[], ["deriveBits"]];
var none = [[], []];
function rsaes(bits) {
  return {
    kty: ["RSA"],
    mode: "key-encryption",
    subtle: { name: "RSA-OAEP", hash: `SHA-${bits}` },
    usages: wrap,
    ops: ["wrapKey", "unwrapKey"]
  };
}
function ecdh(mode) {
  return {
    kty: ["EC", "OKP"],
    mode,
    subtle: { name: "ECDH" },
    resolve: ({ kty, crv, asymmetricKeyType }) => {
      if (crv === "X25519" || asymmetricKeyType === "x25519")
        return { name: "X25519" };
      if (kty === "OKP")
        throw new JOSENotSupported('Invalid or unsupported JWK "alg" (Algorithm) Parameter value');
      return { name: "ECDH", namedCurve: crv };
    },
    usages: derive,
    ops: [void 0, "deriveBits"]
  };
}
function aeskw(bits, gcm = false) {
  return {
    kty: ["oct"],
    mode: "key-wrapping",
    secret: true,
    subtle: { name: gcm ? "AES-GCM" : "AES-KW", length: bits },
    usages: none,
    ops: gcm ? ["encrypt", "decrypt"] : ["wrapKey", "unwrapKey"]
  };
}
function pbes2() {
  return {
    kty: ["oct"],
    mode: "key-wrapping",
    secret: true,
    subtle: { name: "PBKDF2" },
    usages: none,
    ops: ["deriveBits", "deriveBits"]
  };
}
var JWE = table({
  dir: {
    kty: ["oct"],
    mode: "direct-encryption",
    secret: true,
    subtle: { name: "AES-GCM" },
    usages: none,
    ops: ["encrypt", "decrypt"]
  },
  "RSA-OAEP": rsaes(1),
  "RSA-OAEP-256": rsaes(256),
  "RSA-OAEP-384": rsaes(384),
  "RSA-OAEP-512": rsaes(512),
  "ECDH-ES": ecdh("direct-key-agreement"),
  "ECDH-ES+A128KW": ecdh("key-agreement-with-key-wrapping"),
  "ECDH-ES+A192KW": ecdh("key-agreement-with-key-wrapping"),
  "ECDH-ES+A256KW": ecdh("key-agreement-with-key-wrapping"),
  A128KW: aeskw(128),
  A192KW: aeskw(192),
  A256KW: aeskw(256),
  A128GCMKW: aeskw(128, true),
  A192GCMKW: aeskw(192, true),
  A256GCMKW: aeskw(256, true),
  "PBES2-HS256+A128KW": pbes2(),
  "PBES2-HS384+A192KW": pbes2(),
  "PBES2-HS512+A256KW": pbes2()
});
var contentOps = ["encrypt", "decrypt"];
function contentEncryption(bits, cbc = false) {
  return {
    kty: ["oct"],
    secret: true,
    subtle: { name: cbc ? "AES-CBC" : "AES-GCM", length: bits },
    usages: none,
    ops: contentOps,
    cekBits: bits,
    ivBits: cbc ? 128 : 96,
    cbc
  };
}
var ENC = table({
  A128GCM: contentEncryption(128),
  A192GCM: contentEncryption(192),
  A256GCM: contentEncryption(256),
  "A128CBC-HS256": contentEncryption(256, true),
  "A192CBC-HS384": contentEncryption(384, true),
  "A256CBC-HS512": contentEncryption(512, true)
});

// node_modules/jose/dist/webapi/lib/jws_algorithms.js
var sig = [["verify"], ["sign"]];
function hmac(bits) {
  const subtle = { name: "HMAC", hash: `SHA-${bits}` };
  return { kty: ["oct"], secret: true, subtle, signing: subtle, usages: sig };
}
function rsa(bits, saltLength) {
  const subtle = { name: saltLength ? "RSA-PSS" : "RSASSA-PKCS1-v1_5", hash: `SHA-${bits}` };
  return {
    kty: ["RSA"],
    subtle,
    signing: saltLength ? { ...subtle, saltLength } : subtle,
    usages: sig,
    minRsaBits: 2048
  };
}
function ecdsa(crv, bits) {
  return {
    kty: ["EC"],
    crv,
    subtle: { name: "ECDSA", namedCurve: crv },
    signing: { name: "ECDSA", hash: `SHA-${bits}` },
    usages: sig
  };
}
function eddsa() {
  const subtle = { name: "Ed25519" };
  return {
    kty: ["OKP"],
    crv: "Ed25519",
    subtle,
    signing: subtle,
    usages: sig
  };
}
function mldsa(parameterSet) {
  const subtle = { name: `ML-DSA-${parameterSet}` };
  return {
    kty: ["AKP"],
    subtle,
    signing: subtle,
    usages: sig
  };
}
var JWS = table({
  HS256: hmac(256),
  HS384: hmac(384),
  HS512: hmac(512),
  RS256: rsa(256),
  RS384: rsa(384),
  RS512: rsa(512),
  PS256: rsa(256, 32),
  PS384: rsa(384, 48),
  PS512: rsa(512, 64),
  ES256: ecdsa("P-256", 256),
  ES384: ecdsa("P-384", 384),
  ES512: ecdsa("P-521", 512),
  EdDSA: eddsa(),
  Ed25519: eddsa(),
  "ML-DSA-44": mldsa(44),
  "ML-DSA-65": mldsa(65),
  "ML-DSA-87": mldsa(87)
});
function jwsAlgorithm(alg) {
  const entry = typeof alg == "string" ? JWS[alg] : void 0;
  if (!entry)
    throw new JOSENotSupported(`alg ${alg} is not supported either by JOSE or your javascript runtime`);
  return entry;
}

// node_modules/jose/dist/webapi/lib/jws_verify.js
function prepareVerify(options) {
  return [options && validateAlgorithms("algorithms", options.algorithms), options?.crit];
}
function parseProtectedHeader(encodedProtectedHeader) {
  return encodedProtectedHeader === void 0 ? {} : parseJoseHeader(encodedProtectedHeader, JWSInvalid, "JWS Protected Header is invalid");
}
function encodeCompactUnencodedPayload(payload) {
  try {
    return encode(payload);
  } catch (cause) {
    throw new JWSInvalid("JWS Compact Serialization payload must use only ASCII characters", {
      cause
    });
  }
}
async function verifySignature(jws, shared, key, encodeUnencodedPayload, parsedProtected) {
  const { protected: encodedProtectedHeader, header, payload: inputPayload } = jws, protectedHeader = parsedProtected ?? parseProtectedHeader(encodedProtectedHeader);
  if (!isDisjoint(protectedHeader, header))
    throw new JWSInvalid("JWS Protected and JWS Unprotected Header Parameter names must be disjoint");
  const joseHeader = { ...protectedHeader, ...header }, b64 = validateB64(protectedHeader, validateCrit(JWSInvalid, JWS_RECOGNIZED, shared[1], protectedHeader, joseHeader)), { alg } = joseHeader;
  if (typeof alg != "string" || !alg)
    throw new JWSInvalid('JWS "alg" (Algorithm) Header Parameter missing or invalid');
  if (shared[0] && !shared[0].has(alg))
    throw new JOSEAlgNotAllowed('"alg" (Algorithm) Header Parameter value not allowed');
  if (b64) {
    if (typeof inputPayload != "string")
      throw new JWSInvalid("JWS Payload must be a string");
  } else if (typeof inputPayload != "string" && !(inputPayload instanceof Uint8Array))
    throw new JWSInvalid("JWS Payload must be a string or an Uint8Array instance");
  const signingPayload = b64 || typeof inputPayload != "string" ? inputPayload : encodeUnencodedPayload(inputPayload);
  let resolvedKey = false;
  typeof key == "function" && (key = await key(protectedHeader, jws), resolvedKey = true);
  const entry = jwsAlgorithm(alg), signingInput = concat(encodedProtectedHeader !== void 0 ? encode(encodedProtectedHeader) : new Uint8Array(), encode("."), typeof signingPayload == "string" ? shared[2] ??= encodeAsciiMember(signingPayload, "payload", JWSInvalid) : signingPayload), signature = decodeBase64url(jws.signature, "signature", JWSInvalid), verificationKey = await prepareKey(entry, key, "verify"), cryptoKey = await rawKey(verificationKey, entry.subtle, "verify");
  entry.minRsaBits && checkModulusLength(entry.alg, cryptoKey);
  let verified = false;
  try {
    verified = await crypto.subtle.verify(entry.signing, cryptoKey, signature, signingInput);
  } catch (cause) {
    throw new JWSSignatureVerificationFailed(void 0, { cause });
  }
  if (!verified)
    throw new JWSSignatureVerificationFailed();
  const result = { payload: typeof signingPayload == "string" ? decodeBase64url(signingPayload, "payload", JWSInvalid) : signingPayload };
  return encodedProtectedHeader !== void 0 && (result.protectedHeader = protectedHeader), header !== void 0 && (result.unprotectedHeader = header), resolvedKey ? [{ ...result, key: verificationKey }, b64] : [result, b64];
}
async function verifyCompact(jws, shared, key) {
  if (jws instanceof Uint8Array && (jws = decoder.decode(jws)), typeof jws != "string")
    throw new JWSInvalid("Compact JWS must be a string or Uint8Array");
  const { 0: protectedHeader, 1: payload, 2: signature, length } = jws.split(".");
  if (length !== 3)
    throw new JWSInvalid("Invalid Compact JWS");
  return verifySignature({ payload, protected: protectedHeader, signature }, shared, key, encodeCompactUnencodedPayload);
}

// node_modules/jose/dist/webapi/lib/jwt_claims_set.js
var epoch = (date) => Math.floor(date.getTime() / 1e3);
var multipliers = {
  s: 1,
  m: 60,
  h: 3600,
  d: 86400,
  w: 604800,
  y: 31557600
};
var REGEX = /^(\+|\-)? ?(\d+|\d+\.\d+) ?(seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)(?: (ago|from now))?$/i;
var checkFailed = "check_failed";
function invalidDuration() {
  throw new TypeError("Invalid time period format");
}
function secs(str) {
  typeof str != "string" && invalidDuration();
  const matched = REGEX.exec(str);
  (!matched || matched[4] && matched[1]) && invalidDuration();
  const value = parseFloat(matched[2]), durationSeconds = Math.round(value * multipliers[matched[3][0].toLowerCase()]);
  return Number.isFinite(durationSeconds) || invalidDuration(), matched[1] === "-" || matched[4]?.toLowerCase() === "ago" ? -durationSeconds : durationSeconds;
}
function validateInput(label, input) {
  if (!Number.isFinite(input))
    throw new TypeError(`Invalid ${label} input`);
  return input;
}
function validateStringClaim(claim, value) {
  if (typeof value != "string")
    throw new TypeError(`"${claim}" claim must be a string`);
}
function validateAudienceClaim(value) {
  if (typeof value != "string" && (!Array.isArray(value) || Array.from(value).some((member) => typeof member != "string")))
    throw new TypeError('"aud" claim must be a string or an array of strings');
}
function numericDate(value, label) {
  return typeof value == "number" ? validateInput(label, value) : value instanceof Date ? validateInput(label, epoch(value)) : epoch(/* @__PURE__ */ new Date()) + secs(value);
}
var normalizeTyp = (value) => {
  const normalized = value.toLowerCase();
  return value.includes("/") ? normalized : `application/${normalized}`;
};
var checkAudiencePresence = (audPayload, audOption) => typeof audPayload == "string" ? audOption.includes(audPayload) : Array.isArray(audPayload) ? audOption.some((aud) => audPayload.includes(aud)) : false;
function validateNumericDate(claimsSet, claim, required = false) {
  const value = claimsSet[claim];
  if (!(value === void 0 && !required)) {
    if (typeof value != "number")
      throw new JWTClaimValidationFailed(`"${claim}" claim must be a number`, claimsSet, claim, "invalid");
    return value;
  }
}
function unexpectedClaim(claimsSet, claim) {
  throw new JWTClaimValidationFailed(`unexpected "${claim}" claim value`, claimsSet, claim, checkFailed);
}
function validateClaimsSet(protectedHeader, claimsSetBytes, options = {}) {
  let claimsSet;
  try {
    claimsSet = JSON.parse(strictDecoder.decode(claimsSetBytes));
  } catch (cause) {
    throw new JWTInvalid("JWT Claims Set must be a top-level JSON object", { cause });
  }
  if (!isObject(claimsSet))
    throw new JWTInvalid("JWT Claims Set must be a top-level JSON object");
  const { typ } = options;
  if (typ !== void 0 && (typeof protectedHeader.typ != "string" || normalizeTyp(protectedHeader.typ) !== normalizeTyp(typ)))
    throw new JWTClaimValidationFailed('unexpected "typ" JWT header value', claimsSet, "typ", checkFailed);
  const { requiredClaims = [], issuer, subject, audience, maxTokenAge } = options, presenceCheck = [...requiredClaims];
  maxTokenAge !== void 0 && presenceCheck.push("iat"), audience !== void 0 && presenceCheck.push("aud"), subject !== void 0 && presenceCheck.push("sub"), issuer !== void 0 && presenceCheck.push("iss");
  for (const claim of new Set(presenceCheck.reverse()))
    if (!Object.hasOwn(claimsSet, claim))
      throw new JWTClaimValidationFailed(`missing required "${claim}" claim`, claimsSet, claim, "missing");
  issuer !== void 0 && !(Array.isArray(issuer) ? issuer : [issuer]).includes(claimsSet.iss) && unexpectedClaim(claimsSet, "iss"), subject !== void 0 && claimsSet.sub !== subject && unexpectedClaim(claimsSet, "sub"), audience !== void 0 && !checkAudiencePresence(claimsSet.aud, typeof audience == "string" ? [audience] : audience) && unexpectedClaim(claimsSet, "aud");
  const { clockTolerance } = options;
  let tolerance = 0;
  if (typeof clockTolerance == "string")
    tolerance = secs(clockTolerance);
  else if (clockTolerance !== void 0) {
    if (typeof clockTolerance != "number")
      throw new TypeError("Invalid clockTolerance option type");
    tolerance = clockTolerance;
  }
  if (validateInput("clockTolerance option", tolerance), tolerance < 0)
    throw new TypeError("Invalid clockTolerance option input");
  const { currentDate } = options, now = validateInput("currentDate option", epoch(currentDate === void 0 ? /* @__PURE__ */ new Date() : currentDate)), iat = validateNumericDate(claimsSet, "iat", maxTokenAge !== void 0), nbf = validateNumericDate(claimsSet, "nbf");
  if (nbf !== void 0 && nbf > now + tolerance)
    throw new JWTClaimValidationFailed('"nbf" claim timestamp check failed', claimsSet, "nbf", checkFailed);
  const exp = validateNumericDate(claimsSet, "exp");
  if (exp !== void 0 && exp <= now - tolerance)
    throw new JWTExpired('"exp" claim timestamp check failed', claimsSet, "exp", checkFailed);
  if (maxTokenAge !== void 0) {
    const age = now - iat, max = validateInput("maxTokenAge option", typeof maxTokenAge == "number" ? maxTokenAge : secs(maxTokenAge));
    if (max < 0)
      throw new TypeError("Invalid maxTokenAge option input");
    if (age - tolerance > max)
      throw new JWTExpired('"iat" claim timestamp check failed (too far in the past)', claimsSet, "iat", checkFailed);
    if (age < -tolerance)
      throw new JWTClaimValidationFailed('"iat" claim timestamp check failed (it should be in the past)', claimsSet, "iat", checkFailed);
  }
  return claimsSet;
}
var producerClaimsSets;
function producerClaimsSet(producer) {
  return producerClaimsSets.get(producer);
}
function jwtClaimsSetBytes(producer) {
  const claimsSet = producerClaimsSet(producer);
  for (const claim of ["iat", "nbf", "exp"]) {
    const value = claimsSet[claim];
    if (typeof value == "number" && !Number.isFinite(value))
      throw new TypeError(`"${claim}" claim must be a finite number`);
  }
  return encoder.encode(JSON.stringify(claimsSet));
}
var JWTClaimsBuilder = class {
  constructor(claimsSet = {}) {
    if (!isObject(claimsSet))
      throw new TypeError("JWT Claims Set MUST be an object");
    (producerClaimsSets ||= /* @__PURE__ */ new WeakMap()).set(this, structuredClone(claimsSet));
  }
  setIssuer(value) {
    return validateStringClaim("iss", value), producerClaimsSet(this).iss = value, this;
  }
  setSubject(value) {
    return validateStringClaim("sub", value), producerClaimsSet(this).sub = value, this;
  }
  setAudience(value) {
    return validateAudienceClaim(value), producerClaimsSet(this).aud = value, this;
  }
  setJti(value) {
    return validateStringClaim("jti", value), producerClaimsSet(this).jti = value, this;
  }
  setNotBefore(value) {
    return producerClaimsSet(this).nbf = numericDate(value, "setNotBefore"), this;
  }
  setExpirationTime(value) {
    return producerClaimsSet(this).exp = numericDate(value, "setExpirationTime"), this;
  }
  setIssuedAt(value) {
    const claimsSet = producerClaimsSet(this);
    return value === void 0 ? claimsSet.iat = epoch(/* @__PURE__ */ new Date()) : typeof value == "string" ? claimsSet.iat = validateInput("setIssuedAt", epoch(/* @__PURE__ */ new Date()) + secs(value)) : claimsSet.iat = numericDate(value, "setIssuedAt"), this;
  }
};

// node_modules/jose/dist/webapi/jwt/verify.js
async function jwtVerify(jwt, key, options) {
  const [verified, b64] = await verifyCompact(jwt, prepareVerify(options), key);
  if (!b64)
    throw new JWTInvalid("JWTs MUST NOT use unencoded payload");
  const payload = validateClaimsSet(verified.protectedHeader, verified.payload, options);
  return { ...verified, payload };
}

// node_modules/jose/dist/webapi/lib/jws_sign.js
async function createSignature(input, key, rejectUnencoded) {
  let [payload, protectedHeader, unprotectedHeader, crit] = input, encodedProtectedHeader = "";
  if (protectedHeader !== void 0) {
    const normalized = serializeJoseHeader(JWSInvalid, protectedHeader);
    protectedHeader = normalized[0], encodedProtectedHeader = encode2(normalized[1]);
  }
  if (unprotectedHeader !== void 0 && (unprotectedHeader = serializeJoseHeader(JWSInvalid, unprotectedHeader)[0]), !protectedHeader && !unprotectedHeader)
    throw new JWSInvalid("either setProtectedHeader or setUnprotectedHeader must be called before #sign()");
  if (!isDisjoint(protectedHeader, unprotectedHeader))
    throw new JWSInvalid("JWS Protected and JWS Unprotected Header Parameter names must be disjoint");
  const joseHeader = { ...protectedHeader, ...unprotectedHeader };
  validateCritDuplicates(JWSInvalid, protectedHeader);
  const b64 = validateB64(protectedHeader, validateCrit(JWSInvalid, JWS_RECOGNIZED, crit, protectedHeader, joseHeader));
  b64 || rejectUnencoded?.();
  const { alg } = joseHeader;
  if (typeof alg != "string" || !alg)
    throw new JWSInvalid('JWS "alg" (Algorithm) Header Parameter missing or invalid');
  const entry = jwsAlgorithm(alg);
  let encodedPayload = "", signingPayload = payload, signingInput;
  if (b64) {
    const encodedPayloadCache = input[4];
    encodedPayloadCache ? (encodedPayload = encodedPayloadCache[0] ??= encode2(payload), signingPayload = encodedPayloadCache[1] ??= encode(encodedPayload)) : (encodedPayload = encode2(payload), signingInput = encoder.encode(`${encodedProtectedHeader}.${encodedPayload}`));
  }
  signingInput ??= concat(encode(encodedProtectedHeader), encode("."), signingPayload);
  const signingKey = await rawKey(await prepareKey(entry, key, "sign"), entry.subtle, "sign");
  entry.minRsaBits && checkModulusLength(entry.alg, signingKey);
  const jws = {
    signature: encode2(new Uint8Array(await crypto.subtle.sign(entry.signing, signingKey, signingInput))),
    payload: encodedPayload
  };
  return protectedHeader && (jws.protected = encodedProtectedHeader), unprotectedHeader && (jws.header = unprotectedHeader), [jws, b64];
}
async function createCompactSignature(payload, protectedHeader, crit, key, rejectUnencoded) {
  const [jws] = await createSignature([payload, protectedHeader, void 0, crit], key, rejectUnencoded);
  return `${jws.protected}.${jws.payload}.${jws.signature}`;
}

// node_modules/jose/dist/webapi/jwt/sign.js
var SignJWT_base = JWTClaimsBuilder;
var SignJWT = class extends SignJWT_base {
  #protectedHeader;
  setProtectedHeader(protectedHeader) {
    return assertNotSet(this.#protectedHeader, "setProtectedHeader"), this.#protectedHeader = protectedHeader, this;
  }
  async sign(key, options) {
    return createCompactSignature(jwtClaimsSetBytes(this), this.#protectedHeader, options?.crit, key, () => {
      throw new JWTInvalid("JWTs MUST NOT use unencoded payload");
    });
  }
};

// node_modules/jose/dist/webapi/lib/key_algorithm.js
var algArgument = '"alg" (Algorithm)';
function unsupportedAlg(source = 'JWK "alg" (Algorithm) Parameter') {
  throw new JOSENotSupported(`Invalid or unsupported ${source} value`);
}
function keyAlgorithm(alg, source) {
  return (typeof alg == "string" ? JWS[alg] ?? JWE[alg] : void 0) ?? unsupportedAlg(source);
}

// node_modules/jose/dist/webapi/lib/asn1.js
var bytesEqual = (a, b) => {
  if (a.byteLength !== b.length)
    return false;
  for (let i = 0; i < a.byteLength; i++)
    if (a[i] !== b[i])
      return false;
  return true;
};
var createASN1State = (data) => ({ data, pos: 0 });
var readByte = (state) => {
  const byte = state.data[state.pos++];
  if (byte === void 0)
    throw new Error("Unexpected end of ASN.1 input");
  return byte;
};
var parseLength = (state) => {
  const first = readByte(state);
  if (first & 128) {
    const lengthOfLen = first & 127;
    let length = 0;
    for (let i = 0; i < lengthOfLen; i++)
      length = length << 8 | readByte(state);
    return length;
  }
  return first;
};
var expectTag = (state, expectedTag, errorMessage) => {
  if (readByte(state) !== expectedTag)
    throw new Error(errorMessage);
};
var getSubarray = (state, length) => {
  if (length < 0 || state.pos + length > state.data.length)
    throw new Error("Unexpected end of ASN.1 input");
  const result = state.data.subarray(state.pos, state.pos + length);
  return state.pos += length, result;
};
var parseAlgorithmOID = (state) => {
  expectTag(state, 6, "Expected algorithm OID");
  const oidLen = parseLength(state);
  return getSubarray(state, oidLen);
};
function parseKeyHeader(state, keyFormat) {
  if (expectTag(state, 48, `Invalid ${keyFormat === "spki" ? "SPKI" : "PKCS#8"} structure`), parseLength(state), keyFormat === "pkcs8") {
    expectTag(state, 2, "Expected version field");
    const length = parseLength(state);
    state.pos += length;
  }
  expectTag(state, 48, "Expected algorithm identifier"), parseLength(state);
}
var parseECAlgorithmIdentifier = (state) => {
  const algOid = parseAlgorithmOID(state);
  if (bytesEqual(algOid, [43, 101, 110]))
    return "X25519";
  if (!bytesEqual(algOid, [42, 134, 72, 206, 61, 2, 1]))
    throw new Error("Unsupported key algorithm");
  expectTag(state, 6, "Expected curve OID");
  const curveOidLen = parseLength(state), curveOid = getSubarray(state, curveOidLen);
  if (bytesEqual(curveOid, [42, 134, 72, 206, 61, 3, 1, 7]))
    return "P-256";
  if (bytesEqual(curveOid, [43, 129, 4, 0, 34]))
    return "P-384";
  if (bytesEqual(curveOid, [43, 129, 4, 0, 35]))
    return "P-521";
  throw new Error("Unsupported named curve");
};
var genericImport = async (keyFormat, keyData, alg, options) => {
  const extractable = validateExtractableOption(options?.extractable), entry = keyAlgorithm(alg, algArgument);
  entry.secret && unsupportedAlg(algArgument);
  const isPublic = keyFormat === "spki";
  let algorithm;
  if (entry.resolve)
    try {
      const state = createASN1State(keyData);
      parseKeyHeader(state, keyFormat), algorithm = entry.resolve({ crv: parseECAlgorithmIdentifier(state) });
    } catch (cause) {
      throw new JOSENotSupported("Invalid or unsupported key format", { cause });
    }
  else
    algorithm = entry.subtle;
  return crypto.subtle.importKey(keyFormat, keyData, algorithm, extractable ?? isPublic, entry.usages[isPublic ? 0 : 1]);
};
var processPEMData = (pem, pattern) => decodeBase64(pem.replace(pattern, ""));
var fromPKCS8 = (pem, alg, options) => {
  const keyData = processPEMData(pem, /(?:-----(?:BEGIN|END) PRIVATE KEY-----|\s)/g);
  return genericImport("pkcs8", keyData, alg, options);
};

// node_modules/jose/dist/webapi/jwks/local.js
function isUsableJWK(jwk, entry, alg, kid) {
  const { kty, key_ops: keyOps, ext, kid: jwkKid, alg: jwkAlg, use, crv } = jwk;
  return (ext === void 0 || typeof ext == "boolean") && (keyOps === void 0 || Array.isArray(keyOps) && keyOps.every((operation, index) => typeof operation == "string" && keyOps.indexOf(operation) === index) && keyOps.includes("verify")) && entry.kty.includes(kty) && (kid === void 0 || typeof kid == "string" && kid === jwkKid) && (jwkAlg === void 0 ? kty !== "AKP" : alg === jwkAlg) && (use === void 0 || use === "sig") && (!entry.crv || crv === entry.crv);
}
async function importWithAlgCache(cache3, jwk, entry) {
  const cached = cache3.get(jwk) || cache3.set(jwk, {}).get(jwk), { alg } = entry;
  if (cached[alg] === void 0) {
    const pending = jwkToKey(entry, jwk, true).then((key) => {
      if (key.type !== "public")
        throw new JWKSInvalid("JSON Web Key Set members must be public keys");
      return cached[alg] = key, key;
    }).catch((error) => {
      throw cached[alg] === pending && delete cached[alg], error;
    });
    cached[alg] = pending;
  }
  return cached[alg];
}
function createLocalJWKSet(jwks) {
  let snapshot;
  try {
    snapshot = structuredClone(jwks);
  } catch (cause) {
    throw new JWKSInvalid("JSON Web Key Set malformed", { cause });
  }
  if (!isJwkSet(snapshot))
    throw new JWKSInvalid("JSON Web Key Set malformed");
  const metadata = snapshot.keys.map((jwk) => {
    const normalized = snapshotJwk(jwk);
    return Array.isArray(normalized.key_ops) && (normalized.key_ops = [...normalized.key_ops]), normalized;
  }), cached = /* @__PURE__ */ new WeakMap();
  return Object.defineProperty(async (protectedHeader, token) => {
    const { alg, kid } = { ...protectedHeader, ...token?.header }, entry = typeof alg == "string" ? JWS[alg] : void 0;
    if (!entry || entry.secret)
      throw new JOSENotSupported('Unsupported "alg" value for a JSON Web Key Set');
    const candidates = snapshot.keys.filter((_, index) => isUsableJWK(metadata[index], entry, alg, kid)), { 0: jwk, length } = candidates;
    if (!length)
      throw new JWKSNoMatchingKey();
    if (length !== 1) {
      const error = new JWKSMultipleMatchingKeys();
      throw error[Symbol.asyncIterator] = async function* () {
        for (const jwk2 of candidates)
          try {
            yield await importWithAlgCache(cached, jwk2, entry);
          } catch {
          }
      }, error;
    }
    return importWithAlgCache(cached, jwk, entry);
  }, "jwks", {
    value: () => structuredClone(snapshot)
  });
}

// node_modules/jose/dist/webapi/jwks/remote.js
function isCloudflareWorkers() {
  return typeof WebSocketPair < "u" || typeof navigator < "u" && navigator.userAgent === "Cloudflare-Workers" || typeof EdgeRuntime < "u" && EdgeRuntime === "vercel";
}
var USER_AGENT;
(typeof navigator > "u" || !navigator.userAgent?.startsWith?.("Mozilla/5.0 ")) && (USER_AGENT = "jose/v6.2.18");
var customFetch = /* @__PURE__ */ Symbol();
async function fetchJwks(url, headers, signal, fetchImpl = fetch) {
  const response = await fetchImpl(url, {
    method: "GET",
    signal,
    redirect: "manual",
    headers
  }).catch((err) => {
    throw err.name === "TimeoutError" ? new JWKSTimeout(void 0, { cause: err }) : err;
  });
  if (response.status !== 200)
    throw new JOSEError("Expected 200 OK from the JSON Web Key Set HTTP response");
  try {
    return await response.json();
  } catch (cause) {
    throw signal.aborted ? new JWKSTimeout(void 0, { cause }) : new JOSEError("Failed to parse the JSON Web Key Set HTTP response as JSON", { cause });
  }
}
var jwksCache = /* @__PURE__ */ Symbol();
function isFreshFor(timestamp, duration) {
  return Number.isFinite(timestamp) && Date.now() < timestamp + duration;
}
function validateDuration(value, fallback, option) {
  if (Number.isNaN(value))
    throw new TypeError(`"${option}" option must not be NaN`);
  if (typeof value == "number" && value < 0)
    throw new TypeError(`"${option}" option must not be negative`);
  return typeof value == "number" ? value : fallback;
}
function createRemoteJWKSet(url, options) {
  if (!(url instanceof URL))
    throw new TypeError("url must be an instance of URL");
  const href = new URL(url.href).href, opts = options ?? {}, timeoutOption = opts.timeoutDuration;
  if (typeof timeoutOption == "number" && (!Number.isInteger(timeoutOption) || timeoutOption < 0))
    throw new TypeError('"timeoutDuration" option must be a non-negative integer');
  const timeoutDuration = typeof timeoutOption == "number" ? timeoutOption : 5e3, cooldownDuration = validateDuration(opts.cooldownDuration, 3e4, "cooldownDuration"), cacheMaxAge = validateDuration(opts.cacheMaxAge, 6e5, "cacheMaxAge"), headers = new Headers(opts.headers);
  USER_AGENT && !headers.has("User-Agent") && headers.set("User-Agent", USER_AGENT), headers.has("accept") || headers.set("accept", "application/json, application/jwk-set+json");
  const fetchImpl = opts[customFetch], cache3 = opts[jwksCache];
  let jwksTimestamp, pendingFetch, reloadSequence = 0, appliedSequence = 0, local;
  if (cache3 && typeof cache3 == "object") {
    const { uat, jwks } = cache3;
    isFreshFor(uat, cacheMaxAge) && isJwkSet(jwks) && (jwksTimestamp = uat, local = createLocalJWKSet(jwks));
  }
  const reload = async () => {
    if (pendingFetch && isCloudflareWorkers() && (pendingFetch = void 0), !pendingFetch) {
      const sequence = ++reloadSequence, current = pendingFetch = fetchJwks(href, headers, AbortSignal.timeout(timeoutDuration), fetchImpl).then((json2) => {
        const next = createLocalJWKSet(json2);
        if (sequence <= appliedSequence)
          return;
        local = next;
        const updatedAt = Date.now();
        cache3 && (cache3.uat = updatedAt, cache3.jwks = json2), jwksTimestamp = updatedAt, appliedSequence = sequence;
      }).finally(() => {
        pendingFetch === current && (pendingFetch = void 0);
      });
    }
    await pendingFetch;
  };
  return Object.defineProperties(async (protectedHeader, token) => {
    (!local || !isFreshFor(jwksTimestamp, cacheMaxAge)) && await reload();
    try {
      return await local(protectedHeader, token);
    } catch (err) {
      if (err instanceof JWKSNoMatchingKey && !isFreshFor(jwksTimestamp, cooldownDuration))
        return await reload(), local(protectedHeader, token);
      throw err;
    }
  }, {
    coolingDown: {
      get: () => isFreshFor(jwksTimestamp, cooldownDuration),
      enumerable: true
    },
    fresh: {
      get: () => isFreshFor(jwksTimestamp, cacheMaxAge),
      enumerable: true
    },
    reload: {
      value: reload,
      enumerable: true
    },
    reloading: {
      get: () => !!pendingFetch,
      enumerable: true
    },
    jwks: {
      value: () => local?.jwks(),
      enumerable: true
    }
  });
}

// node_modules/jose/dist/webapi/key/import.js
async function importPKCS8(pkcs8, alg, options) {
  if (typeof pkcs8 != "string" || pkcs8.indexOf("-----BEGIN PRIVATE KEY-----") !== 0)
    throw new TypeError('"pkcs8" must be PKCS#8 formatted string');
  return fromPKCS8(pkcs8, alg, options);
}

// errors.mjs
var ApiError = class extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
};

// auth.mjs
var officerDomain = "dvs.gov.my";
var googleKeys = createRemoteJWKSet(
  new URL("https://www.googleapis.com/oauth2/v3/certs"),
  { timeoutDuration: 5e3 }
);
var tokenUrl = "https://oauth2.googleapis.com/token";
var sheetsScope = "https://www.googleapis.com/auth/spreadsheets";
var cachedByScope = /* @__PURE__ */ new Map();
function sameEmail(value) {
  const email = value.trim().toLowerCase();
  return email.endsWith("@gmail.com") ? email.slice(0, -10).replaceAll(".", "") + "@gmail.com" : email;
}
function emails(value = "") {
  return value.split(",").map(sameEmail).filter(Boolean);
}
async function verifyOfficer(request, env) {
  const match = /^Bearer ([\w.-]{1,8192})$/i.exec(request.headers.get("Authorization") ?? "");
  if (!match) throw new ApiError(401, "login_required");
  let payload;
  try {
    ({ payload } = await jwtVerify(match[1], googleKeys, {
      algorithms: ["RS256"],
      audience: env.GOOGLE_CLIENT_ID,
      issuer: ["https://accounts.google.com", "accounts.google.com"],
      requiredClaims: ["exp", "iat", "sub", "aud", "iss"]
    }));
  } catch (error) {
    if (error instanceof errors_exports.JWKSTimeout || !(error instanceof errors_exports.JOSEError)) {
      throw new ApiError(503, "google_signin_unavailable");
    }
    throw new ApiError(401, "invalid_login");
  }
  if (payload.aud !== env.GOOGLE_CLIENT_ID || !/^\d{1,255}$/.test(payload.sub)) {
    throw new ApiError(401, "invalid_login");
  }
  const email = typeof payload.email === "string" ? sameEmail(payload.email) : "";
  const owners = emails(env.GSI_ADMIN_EMAILS);
  const owner = owners.includes(email);
  const dvsAccount = payload.hd === officerDomain && /^[^@\s]+@dvs\.gov\.my$/.test(email);
  const namedGmail = owner && payload.hd === void 0 && /^[^@\s]+@gmail\.com$/.test(email);
  if (payload.email_verified !== true || !(dvsAccount || namedGmail)) {
    throw new ApiError(403, "dvs_account_required");
  }
  const allowedEmails = emails(env.GSI_ALLOWED_EMAILS);
  if (allowedEmails.length && !allowedEmails.includes(email)) {
    throw new ApiError(403, "officer_not_allowed");
  }
  const name = typeof payload.name === "string" ? payload.name.trim().slice(0, 200) : "";
  return {
    sub: payload.sub,
    email,
    name: name || email,
    expiresAt: payload.exp * 1e3,
    owner,
    owners,
    admin: owner
  };
}
async function exchangeServiceToken(secret, scope) {
  let assertion;
  try {
    const account = JSON.parse(secret);
    if (account.type !== "service_account" || !account.client_email || !account.private_key) {
      throw new Error("Invalid service account");
    }
    const key = await importPKCS8(account.private_key, "RS256");
    assertion = await new SignJWT({ scope }).setProtectedHeader({ alg: "RS256", kid: account.private_key_id }).setIssuer(account.client_email).setAudience(tokenUrl).setIssuedAt().setExpirationTime("55m").sign(key);
  } catch {
    throw new ApiError(503, "sheets_credentials_invalid");
  }
  const response = await fetch(tokenUrl, {
    method: "POST",
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion
    }),
    signal: AbortSignal.timeout(8e3)
  }).catch(() => {
    throw new ApiError(503, "sheets_unavailable");
  });
  if (!response.ok) {
    const denied = response.status === 400 || response.status === 401 || response.status === 403;
    throw new ApiError(503, denied ? "sheets_credentials_invalid" : "sheets_unavailable");
  }
  const { access_token: token, expires_in: lifetime } = await response.json();
  if (typeof token !== "string" || !Number.isFinite(lifetime) || lifetime <= 0) {
    throw new ApiError(503, "sheets_unavailable");
  }
  return { token, refreshAt: Date.now() + Math.max(0, lifetime - 60) * 1e3 };
}
async function serviceToken(secret, write) {
  const scope = write ? sheetsScope : sheetsScope + ".readonly";
  const cached = cachedByScope.get(scope);
  if (cached?.secret === secret && cached.refreshAt > Date.now()) {
    return cached.token;
  }
  const token = await exchangeServiceToken(secret, scope);
  cachedByScope.set(scope, { secret, ...token });
  return token.token;
}

// sheets.mjs
var auditHeaders = ["ID Rekod API", "ID Akaun Pegawai", "Status Rekod API"];
var metadataKey = "dvs_gsi_record";
var inputs = ["date", "id", "breed", "age", "location", "body", "left", "right"];
var recordKeyPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
function requiredText(value) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 200) {
    throw new ApiError(400, "invalid_record");
  }
  return value.trim();
}
function validateRecord(input, officer, range) {
  if (typeof input?.recordKey !== "string" || !recordKeyPattern.test(input.recordKey)) {
    throw new ApiError(400, "invalid_record_key");
  }
  const date = requiredText(input.date);
  const parsed = new Date(date);
  const age = numberInput(input.age);
  const weights = measures(input.body, input.left, input.right);
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== date || !Number.isFinite(age) || age < 0 || age > 240 || !weights) {
    throw new ApiError(400, "invalid_record");
  }
  return {
    recordKey: input.recordKey,
    owner: officer.sub,
    date,
    id: requiredText(input.id),
    breed: requiredText(input.breed),
    age,
    officer: officer.name,
    location: requiredText(input.location),
    body: weights.b,
    left: weights.l,
    right: weights.r,
    total: Number(weights.total.toFixed(2)),
    gsi: Number(weights.gsi.toFixed(2)),
    category: category(weights.gsi, range),
    savedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
function rowData(values) {
  return {
    values: values.map((value) => ({
      userEnteredValue: typeof value === "number" ? { numberValue: value } : { stringValue: value }
    }))
  };
}
function canDelete(record, officer) {
  return Boolean(record.recordKey && (officer.admin || record.owner === officer.sub));
}
function publicRecord(record, officer) {
  const values = Object.fromEntries(recordFields.map((field) => [field, record[field]]));
  if (record.recordKey) {
    values.total = Number(values.total).toFixed(2);
    values.gsi = Number(values.gsi).toFixed(2);
  }
  return { ...values, recordKey: record.recordKey, canDelete: canDelete(record, officer) };
}
var SheetsError = class extends Error {
  constructor(status, reason, providerReason) {
    super("Google Sheets request failed");
    this.status = status;
    this.reason = reason;
    this.providerReason = providerReason;
  }
};
var knownReasons = [
  "SERVICE_DISABLED",
  "ACCESS_TOKEN_SCOPE_INSUFFICIENT",
  "PERMISSION_DENIED",
  "IAM_PERMISSION_DENIED",
  "API_KEY_SERVICE_BLOCKED",
  "CONSUMER_INVALID",
  "SERVICE_USAGE_DENIED",
  "forbidden",
  "insufficientPermissions"
];
async function deniedFailure(response) {
  const { error: detail } = await response.json().catch(() => ({})) ?? {};
  const raw = detail?.details?.find?.((item) => item?.reason)?.reason ?? detail?.errors?.[0]?.reason ?? detail?.status;
  const provider = knownReasons.includes(raw) ? raw : "OTHER_403";
  const message2 = String(detail?.message ?? "").toLowerCase();
  let reason = provider;
  if (/has not been used|api.*disabled|service disabled|not enabled/.test(message2)) reason = "SHEETS_API_NOT_ENABLED";
  else if (/insufficient authentication scopes|insufficient.*scope/.test(message2)) reason = "INSUFFICIENT_SCOPE";
  else if (/caller does not have permission|permission to access|access denied/.test(message2)) reason = "FILE_OR_POLICY_DENIED";
  else if (/quota project|consumer project|consumer invalid/.test(message2)) reason = "API_CONSUMER_DENIED";
  return new SheetsError(403, reason, provider);
}
function sheetsDiagnostics(error, env) {
  if (!(error instanceof SheetsError) || ![401, 403, 404].includes(error.status)) return {};
  if (error.status !== 403) return { upstreamStatus: error.status };
  let matches = false;
  try {
    const account = JSON.parse(env.GOOGLE_SERVICE_ACCOUNT_JSON);
    matches = account.type === "service_account" && account.project_id === "dvs-gsi-calculator" && account.client_email === "dvs-gsi-sheets@dvs-gsi-calculator.iam.gserviceaccount.com";
  } catch {
  }
  return {
    upstreamStatus: 403,
    upstreamReason: error.reason,
    googleErrorReason: error.providerReason,
    serviceIdentityMatchesProduction: matches
  };
}
var cancelledState = (officer, mark = "") => "DIPADAM:" + (/* @__PURE__ */ new Date()).toISOString() + mark + ":" + officer.sub;
var replaced = (record) => record.state.includes("Z-1:");
var changeState = (sheetId, find, replacement) => ({ findReplace: {
  find,
  replacement,
  matchEntireCell: true,
  matchCase: true,
  includeFormulas: false,
  range: { sheetId, startRowIndex: 1, startColumnIndex: 15, endColumnIndex: 16 }
} });
var metadataIdOf = (key) => parseInt(key.slice(0, 8), 16) % 2147483647 + 1;
function addRecord(sheetId, record) {
  return [
    { createDeveloperMetadata: { developerMetadata: {
      location: { sheetId },
      visibility: "DOCUMENT",
      metadataId: metadataIdOf(record.recordKey),
      metadataKey,
      metadataValue: record.recordKey
    } } },
    { appendCells: {
      sheetId,
      rows: [rowData([...recordFields.map((field) => record[field]), record.recordKey, record.owner, "AKTIF:" + record.recordKey])],
      fields: "userEnteredValue"
    } }
  ];
}
var RecordSheet = class {
  constructor(env, write) {
    this.tab = env.SHEETS_TAB;
    this.range = "'" + this.tab.replaceAll("'", "''") + "'!A1:P";
    this.base = "https://sheets.googleapis.com/v4/spreadsheets/" + encodeURIComponent(env.SHEETS_SPREADSHEET_ID);
    this.secret = env.GOOGLE_SERVICE_ACCOUNT_JSON;
    this.write = write;
  }
  async request(path, body) {
    const token = await serviceToken(this.secret, this.write);
    const response = await fetch(this.base + path, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: "Bearer " + token,
        ...body && { "Content-Type": "application/json" }
      },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(12e3)
    }).catch(() => {
      throw new SheetsError(0);
    });
    if (!response.ok) {
      if (response.status === 403) throw await deniedFailure(response);
      await response.body?.cancel();
      throw new SheetsError(response.status);
    }
    return response.json();
  }
  async properties() {
    const { sheets } = await this.request("?fields=sheets(properties(sheetId,title,gridProperties(columnCount)))");
    return sheets?.map((sheet) => sheet.properties).find((properties) => properties.title === this.tab);
  }
  async tabId() {
    return (await this.properties())?.sheetId;
  }
  async sheetId() {
    const tab = await this.properties();
    if (!Number.isInteger(tab?.sheetId) || !(tab.gridProperties?.columnCount >= 16)) {
      throw new ApiError(503, "sheets_schema");
    }
    return tab.sheetId;
  }
  async read() {
    const { values = [] } = await this.request("/values/" + encodeURIComponent(this.range) + "?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING");
    const [header = [], ...rows] = values;
    const needsHeaders = auditHeaders.every((_, index) => !header[index + 13]);
    if (!recordHeaders.every((label, index) => label === header[index]) || !needsHeaders && !auditHeaders.every((label, index) => label === header[index + 13])) {
      throw new ApiError(503, "sheets_schema");
    }
    const records = [];
    for (const row of rows) {
      if (!row.some((value) => value !== "" && value != null)) continue;
      const record = Object.fromEntries(recordFields.map((field, index) => [field, row[index] ?? ""]));
      const [recordKey = "", owner = "", state = ""] = row.slice(13);
      if (recordKey || owner || state) {
        if (needsHeaders || typeof recordKey !== "string" || typeof owner !== "string" || typeof state !== "string" || !recordKeyPattern.test(recordKey) || !/^\d{1,255}$/.test(owner) || state !== "AKTIF:" + recordKey && !/^DIPADAM:[\dTZ:.\-]+:\d{1,255}$/.test(state)) {
          throw new ApiError(503, "sheets_schema");
        }
      }
      records.push({ ...record, recordKey, owner, state, deleted: state.startsWith("DIPADAM:") });
    }
    return { records, needsHeaders };
  }
  async list(officer) {
    const { records } = await this.read();
    return records.reverse().filter((record) => !record.deleted && (officer.admin || record.owner === officer.sub)).map((record) => publicRecord(record, officer));
  }
  async save(record, officer) {
    const checkExisting = (records) => {
      const existing2 = records.find((item) => item.recordKey === record.recordKey);
      if (!existing2) return null;
      if (existing2.owner !== officer.sub || inputs.some((field) => existing2[field] !== record[field])) {
        throw new ApiError(409, "record_key_conflict");
      }
      if (existing2.deleted) throw new ApiError(409, "record_deleted");
      return { record: publicRecord(existing2, officer), created: false };
    };
    const before = await this.read();
    const existing = checkExisting(before.records);
    if (existing) return existing;
    const sheetId = await this.sheetId();
    const metadataId = metadataIdOf(record.recordKey);
    const requests = [];
    if (before.needsHeaders) {
      requests.push({ updateCells: {
        start: { sheetId, rowIndex: 0, columnIndex: 13 },
        rows: [rowData(auditHeaders)],
        fields: "userEnteredValue"
      } });
    }
    requests.push(...addRecord(sheetId, record));
    try {
      await this.request(":batchUpdate", { requests });
    } catch (error) {
      const found = checkExisting((await this.read()).records);
      if (found) return found;
      if (error.status === 400 || error.status === 409) {
        const marker = await this.request("/developerMetadata/" + metadataId).catch((failure) => {
          if (failure.status !== 404) throw failure;
        });
        if (marker && marker.metadataValue !== record.recordKey) {
          throw new ApiError(409, "record_key_conflict");
        }
      }
      throw error;
    }
    return { record: publicRecord(record, officer), created: true };
  }
  async cancelled(officer) {
    const { records } = await this.read();
    return records.reverse().filter((record) => record.deleted && !replaced(record)).slice(0, 200).map((record) => publicRecord(record, officer));
  }
  // Cancelling only changes the status cell; the row and its readings stay in the sheet.
  async setCancelled(key, cancel, officer, note) {
    const record = (await this.read()).records.find((item) => item.recordKey === key);
    if (!record || replaced(record)) throw new ApiError(404, "record_not_found");
    if (record.deleted === cancel) return;
    const sheetId = await this.sheetId();
    const { replies } = await this.request(":batchUpdate", { requests: [
      changeState(sheetId, record.state, cancel ? cancelledState(officer) : "AKTIF:" + key),
      note(record)
    ] });
    if (!replies?.[0]?.findReplace?.occurrencesChanged) throw new ApiError(409, "record_changed");
  }
  // A correction adds a new row and retires the old one, so the first reading is never lost.
  async correct(key, fixed, officer, range, note) {
    const { records } = await this.read();
    if (records.some((item) => item.recordKey === fixed.recordKey)) return;
    const old = records.find((item) => item.recordKey === key);
    if (!old) throw new ApiError(404, "record_not_found");
    if (old.deleted) throw new ApiError(409, "record_changed");
    const sameWeights = ["body", "left", "right"].every((field) => old[field] === fixed[field]);
    const record = {
      ...fixed,
      owner: old.owner,
      officer: old.officer,
      category: sameWeights ? old.category : category(measures(fixed.body, fixed.left, fixed.right).gsi, range)
    };
    const sheetId = await this.sheetId();
    let replies;
    try {
      ({ replies } = await this.request(":batchUpdate", { requests: [
        changeState(sheetId, old.state, cancelledState(officer, "-1")),
        ...addRecord(sheetId, record),
        note(old)
      ] }));
    } catch (error) {
      if ((await this.read()).records.some((item) => item.recordKey === fixed.recordKey)) return;
      throw error;
    }
    if (replies?.[0]?.findReplace?.occurrencesChanged) return;
    await this.request(":batchUpdate", { requests: [
      changeState(sheetId, "AKTIF:" + fixed.recordKey, cancelledState(officer, "-1"))
    ] });
    throw new ApiError(409, "record_changed");
  }
};
function sheetsFailure(error) {
  if (!(error instanceof SheetsError)) return error;
  if ([401, 403, 404].includes(error.status)) return new ApiError(503, "sheets_access");
  if (error.status === 429) return new ApiError(503, "sheets_quota");
  return new ApiError(503, "sheets_unavailable");
}

// control.mjs
var logTab = "Log Admin";
var logHeaders = ["Tarikh", "Oleh", "Tindakan", "Perkara", "Nilai", "Sebab"];
var newSheetId = 20261224;
var cacheMs = 3e4;
var cache2 = /* @__PURE__ */ new Map();
var firstLogin = "LOG MASUK PERTAMA";
var clean = (value) => typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
var breedKey = (name) => clean(name).toLowerCase();
function parseRange(text) {
  const [min, max] = String(text).split("-").map(Number);
  return min > 0 && max > min && max <= 100 ? { min, max } : null;
}
function currentState(rows) {
  const people = /* @__PURE__ */ new Map();
  const breeds = /* @__PURE__ */ new Map();
  const officers = /* @__PURE__ */ new Map();
  let range = defaultRange;
  for (const { at, by, action, subject, value, reason } of rows) {
    if (action === "ADMIN" || action === "SEKAT") people.set(sameEmail(subject), { email: sameEmail(subject), role: action, by, at, reason });
    else if (action === "BUANG ADMIN" || action === "BUKA SEKATAN") people.delete(sameEmail(subject));
    else if (action === firstLogin) officers.set(sameEmail(subject), { email: sameEmail(subject), name: clean(value) });
    else if (action === "JULAT GSI") range = parseRange(value) ?? range;
    else if (action === "TAMBAH BAKA") breeds.set(breedKey(subject), clean(subject));
    else if (action === "BUANG BAKA") breeds.delete(breedKey(subject));
  }
  return { people, officers, settings: { ...range, breeds: [...breeds.values()].sort((a, b) => a.localeCompare(b, "ms")) } };
}
var ControlLog = class extends RecordSheet {
  constructor(env, write) {
    super({ ...env, SHEETS_TAB: logTab }, write);
    this.range = "'" + logTab + "'!A1:F";
  }
  // Returns null while the tab does not exist.
  async rows() {
    let values;
    try {
      ({ values = [] } = await this.request("/values/" + encodeURIComponent(this.range) + "?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING"));
    } catch (error) {
      if (error.status === 400 && await this.tabId() === void 0) return null;
      throw error;
    }
    const [header = [], ...rows] = values;
    if (!logHeaders.every((label, index) => label === header[index])) throw new ApiError(503, "control_schema");
    return rows.filter((row) => row[2]).map((row) => {
      const [at, by, action, subject, value, reason] = Array.from({ length: 6 }, (_, cell) => String(row[cell] ?? ""));
      return { at, by, action, subject, value, reason };
    });
  }
  async create() {
    const header = { values: rowData(logHeaders).values.map((cell) => ({ ...cell, userEnteredFormat: {
      backgroundColor: { red: 0.118, green: 0.216, blue: 0.522 },
      textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } }
    } })) };
    await this.request(":batchUpdate", { requests: [
      { addSheet: { properties: {
        sheetId: newSheetId,
        title: logTab,
        gridProperties: { rowCount: 1e3, columnCount: 6, frozenRowCount: 1 }
      } } },
      { updateCells: {
        start: { sheetId: newSheetId, rowIndex: 0, columnIndex: 0 },
        rows: [header],
        fields: "userEnteredValue,userEnteredFormat"
      } },
      { addProtectedRange: { protectedRange: {
        range: { sheetId: newSheetId },
        warningOnly: true,
        description: "Diurus oleh GSI Calculator. Jangan ubah dengan tangan."
      } } }
    ] });
  }
};
var append = (sheetId, officer, { action, subject, value = "", reason = "" }) => ({ appendCells: {
  sheetId,
  rows: [rowData([(/* @__PURE__ */ new Date()).toISOString(), officer.email, action, subject, value, reason])],
  fields: "userEnteredValue"
} });
async function withAccess(officer, env) {
  let known = cache2.get(env.SHEETS_SPREADSHEET_ID);
  if (!known || Date.now() - known.at > cacheMs) {
    const rows = await new ControlLog(env, false).rows();
    known = { at: Date.now(), state: rows && currentState(rows) };
    if (rows) cache2.set(env.SHEETS_SPREADSHEET_ID, known);
  }
  if (!known.state && !officer.owner) throw new ApiError(503, "control_missing");
  const { people, settings } = known.state ?? currentState([]);
  const role = people.get(officer.email)?.role;
  if (role === "SEKAT" && !officer.owner) throw new ApiError(403, "officer_blocked");
  return { ...officer, admin: officer.owner || role === "ADMIN", settings };
}
async function rememberOfficer(officer, env) {
  const state = cache2.get(env.SHEETS_SPREADSHEET_ID)?.state;
  if (!state || officer.owner || state.officers.has(officer.email) || env.GSI_WRITES_ENABLED !== "true") return;
  try {
    const log = new ControlLog(env, true);
    const sheetId = await log.tabId();
    if (sheetId === void 0) return;
    const entry = { action: firstLogin, subject: officer.email, value: officer.name };
    await log.request(":batchUpdate", { requests: [append(sheetId, officer, entry)] });
    state.officers.set(officer.email, { email: officer.email, name: officer.name });
  } catch {
  }
}
async function adminView(officer, env) {
  const log = new ControlLog(env, true);
  let rows = await log.rows();
  if (!rows) {
    if (env.GSI_WRITES_ENABLED !== "true") throw new ApiError(503, "control_missing");
    await log.create();
    rows = [];
  }
  const { people, officers, settings } = currentState(rows);
  const reasons = new Map(rows.filter((row) => row.action === "BATAL REKOD").map((row) => [row.value, row]));
  const cancelled = (await new RecordSheet(env, false).cancelled(officer)).map((record) => ({ ...record, reason: reasons.get(record.recordKey)?.reason ?? "" }));
  return {
    owners: officer.owners,
    people: [...people.values()],
    settings,
    cancelled,
    officers: [...officers.values()].sort((a, b) => a.name.localeCompare(b.name, "ms")),
    log: rows.filter((row) => row.action !== firstLogin).slice(-200).reverse()
  };
}
function requiredReason(value) {
  const reason = clean(value);
  if (reason.length < 3 || reason.length > 200) throw new ApiError(400, "reason_required");
  return reason;
}
function personEntry(input, officer, people) {
  const email = sameEmail(clean(input.email));
  if (email.length > 200 || !new RegExp("^[a-z0-9._+-]+@" + officerDomain.replaceAll(".", "\\.") + "$").test(email)) throw new ApiError(400, "invalid_email");
  if (officer.owners.includes(email)) throw new ApiError(400, "protected_account");
  const now = people.get(email)?.role;
  if (input.action === "addAdmin") return now === "ADMIN" ? null : { action: "ADMIN", subject: email };
  if (input.action === "removeAdmin") return now === "ADMIN" ? { action: "BUANG ADMIN", subject: email } : null;
  if (input.action === "unblock") return now === "SEKAT" ? { action: "BUKA SEKATAN", subject: email } : null;
  return now === "SEKAT" ? null : { action: "SEKAT", subject: email, reason: requiredReason(input.reason) };
}
function settingEntry(input, { breeds, min, max }) {
  if (input.action === "setRange") {
    const [low, high] = [input.min, input.max].map((value) => Math.round(Number(value) * 100) / 100);
    if (!parseRange(low + "-" + high)) throw new ApiError(400, "invalid_range");
    return low === min && high === max ? null : { action: "JULAT GSI", subject: min + "-" + max, value: low + "-" + high, reason: requiredReason(input.reason) };
  }
  const name = clean(input.name);
  if (!name || name.length > 100) throw new ApiError(400, "invalid_breed_name");
  const known = breeds.find((breed) => breedKey(breed) === breedKey(name));
  if (input.action === "addBreed") {
    if (!known && breeds.length >= 200) throw new ApiError(400, "invalid_breed_name");
    return known ? null : { action: "TAMBAH BAKA", subject: name };
  }
  return known ? { action: "BUANG BAKA", subject: known } : null;
}
var fieldNames = {
  date: "tarikh",
  id: "ID ayam",
  breed: "baka",
  age: "umur",
  location: "ladang",
  body: "berat badan",
  left: "testis kiri",
  right: "testis kanan"
};
var personActions = ["addAdmin", "removeAdmin", "block", "unblock"];
var settingActions = ["setRange", "addBreed", "removeBreed"];
var recordActions = ["cancelRecord", "restoreRecord", "correctRecord"];
async function adminAction(input, officer, env) {
  if (![...personActions, ...settingActions, ...recordActions].includes(input?.action)) throw new ApiError(400, "invalid_action");
  const log = new ControlLog(env, true);
  const rows = await log.rows();
  if (!rows) throw new ApiError(503, "control_missing");
  const { people, settings } = currentState(rows);
  const logId = await log.tabId();
  if (recordActions.includes(input.action)) {
    if (!recordKeyPattern.test(input.recordKey)) throw new ApiError(400, "invalid_record_key");
    const sheet = new RecordSheet(env, true);
    const reason = requiredReason(input.reason);
    const note = (action, record, value = record.recordKey) => append(logId, officer, {
      action,
      subject: [record.id, record.location, record.date].join(" | ").slice(0, 500),
      value,
      reason
    });
    if (input.action === "correctRecord") {
      const fixed = validateRecord({ ...input.record, recordKey: input.newKey }, officer);
      await sheet.correct(input.recordKey, fixed, officer, settings, (old) => {
        const changed = Object.keys(fieldNames).filter((field) => old[field] !== fixed[field]).map((field) => fieldNames[field] + ": " + old[field] + " \u2192 " + fixed[field]).join("; ");
        return note("BETULKAN REKOD", old, (old.recordKey + " \u2192 " + fixed.recordKey + "; " + changed).slice(0, 2e3));
      });
    } else {
      await sheet.setCancelled(
        input.recordKey,
        input.action === "cancelRecord",
        officer,
        (record) => note(input.action === "cancelRecord" ? "BATAL REKOD" : "PULIH REKOD", record)
      );
    }
    return;
  }
  const entry = personActions.includes(input.action) ? personEntry(input, officer, people) : settingEntry(input, settings);
  if (entry) await log.request(":batchUpdate", { requests: [append(logId, officer, entry)] });
  cache2.delete(env.SHEETS_SPREADSHEET_ID);
}
function checkedBreed(breed, breeds) {
  if (!breeds.length) return breed;
  const known = breeds.find((item) => breedKey(item) === breedKey(breed));
  if (!known) throw new ApiError(400, "breed_not_listed");
  return known;
}

// farms.mjs
var farmsTab = "Ladang";
var farmHeaders = [
  "Nama Ladang",
  "Nama Pemilik",
  "No. Telefon",
  "ID Premis",
  "Dikemas Kini Oleh",
  "Tarikh Kemas Kini",
  "ID Akaun Pegawai"
];
var newSheetId2 = 20261223;
var clean2 = (value) => typeof value === "string" ? value.trim().replace(/\s+/g, " ") : "";
var farmKey = (name) => clean2(name).toLowerCase();
function validateFarm(input, officer) {
  const [name, owner, phone, premise] = [input?.name, input?.owner, input?.phone, input?.premise].map(clean2);
  const digits = phone.replace(/\D/g, "");
  if (!name || name.length > 200 || !owner || owner.length > 200 || premise.length > 100 || !/^\+?[\d\s()-]{7,25}$/.test(phone) || digits.length < 7 || digits.length > 15) {
    throw new ApiError(400, "invalid_farm");
  }
  return {
    name,
    owner,
    phone,
    premise: premise.toUpperCase() || "TIADA",
    officer: officer.name,
    savedAt: (/* @__PURE__ */ new Date()).toISOString(),
    account: officer.sub
  };
}
function publicFarm({ name, owner, phone, premise }) {
  return { name, owner, phone, premise };
}
var FarmSheet = class extends RecordSheet {
  constructor(env, write) {
    super({ ...env, SHEETS_TAB: farmsTab }, write);
    this.range = "'" + farmsTab + "'!A1:G";
  }
  // Returns null while the tab has not been created yet.
  async readFarms() {
    let values;
    try {
      ({ values = [] } = await this.request("/values/" + encodeURIComponent(this.range) + "?valueRenderOption=UNFORMATTED_VALUE&dateTimeRenderOption=FORMATTED_STRING"));
    } catch (error) {
      if (error.status === 400 && await this.tabId() === void 0) return null;
      throw error;
    }
    const [header = [], ...rows] = values;
    if (!farmHeaders.every((label, index) => label === header[index])) throw new ApiError(503, "sheets_schema");
    return rows.map((row, index) => {
      const [name, owner, phone, premise, , , account] = Array.from({ length: 7 }, (_, cell) => String(row[cell] ?? ""));
      return { name, owner, phone, premise: premise || "TIADA", account, rowIndex: index + 1 };
    }).filter((farm) => farm.name);
  }
  async list(officer) {
    const latest = /* @__PURE__ */ new Map();
    for (const farm of await this.readFarms() ?? []) {
      if (officer.admin || farm.account === officer.sub) latest.set(farmKey(farm.name), farm);
    }
    return [...latest.values()].map(publicFarm);
  }
  async save(farm, officer) {
    const farms = await this.readFarms();
    const row = rowData([farm.name, farm.owner, farm.phone, farm.premise, farm.officer, farm.savedAt, farm.account]);
    const requests = [];
    if (farms) {
      const sheetId = await this.tabId();
      const existing = farms.findLast((item) => item.account === officer.sub && farmKey(item.name) === farmKey(farm.name));
      requests.push(existing ? { updateCells: { start: { sheetId, rowIndex: existing.rowIndex, columnIndex: 0 }, rows: [row], fields: "userEnteredValue" } } : { appendCells: { sheetId, rows: [row], fields: "userEnteredValue" } });
    } else {
      const header = { values: rowData(farmHeaders).values.map((cell) => ({ ...cell, userEnteredFormat: {
        backgroundColor: { red: 0.118, green: 0.216, blue: 0.522 },
        textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } }
      } })) };
      requests.push(
        { addSheet: { properties: {
          sheetId: newSheetId2,
          title: farmsTab,
          gridProperties: { rowCount: 1e3, columnCount: 7, frozenRowCount: 1 }
        } } },
        { updateCells: {
          start: { sheetId: newSheetId2, rowIndex: 0, columnIndex: 0 },
          rows: [header],
          fields: "userEnteredValue,userEnteredFormat"
        } },
        { updateCells: {
          start: { sheetId: newSheetId2, rowIndex: 1, columnIndex: 0 },
          rows: [row],
          fields: "userEnteredValue"
        } }
      );
    }
    await this.request(":batchUpdate", { requests });
    return publicFarm(farm);
  }
};

// limits.mjs
var limitPerMinute = 60;
var recent = /* @__PURE__ */ new Map();
function slowDown(account) {
  const now = Date.now();
  if (recent.size > 5e3) recent.clear();
  const times = (recent.get(account) ?? []).filter((time) => now - time < 6e4);
  if (times.length >= limitPerMinute) throw new ApiError(429, "too_many_requests");
  recent.set(account, [...times, now]);
}

// index.mjs
var recordPath = "/api/records";
var maxBodyBytes = 8192;
var routes = /* @__PURE__ */ new Map([
  ["/health", ["GET"]],
  ["/api/config", ["GET"]],
  ["/api/me", ["GET"]],
  [recordPath, ["GET", "POST"]],
  [recordPath + ".csv", ["GET"]],
  ["/api/farms", ["GET", "POST"]],
  ["/api/admin", ["GET", "POST"]]
]);
function json(body, status = 200) {
  return Response.json(body, { status });
}
function authConfigured(env) {
  return Boolean(env.APP_ORIGIN && /^[\w-]+\.apps\.googleusercontent\.com$/.test(env.GOOGLE_CLIENT_ID ?? ""));
}
function sheetsConfigured(env) {
  return Boolean(/^[\w-]+$/.test(env.SHEETS_SPREADSHEET_ID ?? "") && env.GOOGLE_SERVICE_ACCOUNT_JSON && env.SHEETS_TAB);
}
async function readBody(request) {
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get("Content-Type") ?? "")) {
    throw new ApiError(415, "json_required");
  }
  if (!request.body) throw new ApiError(400, "invalid_json");
  if (Number(request.headers.get("Content-Length")) > maxBodyBytes) {
    throw new ApiError(413, "body_too_large");
  }
  const reader = request.body.getReader();
  const decoder2 = new TextDecoder("utf-8", { fatal: true });
  let length = 0;
  let value = "";
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      length += chunk.value.length;
      if (length > maxBodyBytes) throw new ApiError(413, "body_too_large");
      value += decoder2.decode(chunk.value, { stream: true });
    }
    return JSON.parse(value + decoder2.decode());
  } catch (error) {
    await reader.cancel().catch(() => {
    });
    if (error instanceof ApiError) throw error;
    throw new ApiError(400, "invalid_json");
  } finally {
    reader.releaseLock();
  }
}
async function handle(request, env, path, method) {
  if (path === "/health") return json({ status: "ok", configured: authConfigured(env) && sheetsConfigured(env) });
  if (!authConfigured(env)) throw new ApiError(503, "api_unconfigured");
  if (path === "/api/config") return json({ clientId: env.GOOGLE_CLIENT_ID, domain: officerDomain });
  if (path !== "/api/me" && !sheetsConfigured(env)) throw new ApiError(503, "api_unconfigured");
  const identity = await verifyOfficer(request, env);
  slowDown(identity.sub);
  const officer = sheetsConfigured(env) ? await withAccess(identity, env) : identity;
  if (path === "/api/me") {
    if (sheetsConfigured(env)) await rememberOfficer(officer, env);
    return json({
      name: officer.name,
      email: officer.email,
      expiresAt: officer.expiresAt,
      owner: officer.owner,
      admin: officer.admin,
      settings: officer.settings
    });
  }
  const write = method === "POST" || method === "DELETE";
  if (method === "DELETE" || write && env.GSI_WRITES_ENABLED !== "true") throw new ApiError(403, "writes_disabled");
  if (path === "/api/admin") {
    if (!officer.owner) throw new ApiError(403, "owner_only");
    if (write) await adminAction(await readBody(request), officer, env);
    return json(await adminView(officer, env));
  }
  if (path === "/api/farms") {
    const farms = new FarmSheet(env, write);
    if (!write) return json({ farms: await farms.list(officer) });
    return json({ farm: await farms.save(validateFarm(await readBody(request), officer), officer) });
  }
  const sheet = new RecordSheet(env, write);
  if (method === "POST") {
    const record = validateRecord(await readBody(request), officer, officer.settings);
    record.breed = checkedBreed(record.breed, officer.settings.breeds);
    const result = await sheet.save(record, officer);
    return json({ record: result.record }, result.created ? 201 : 200);
  }
  const records = await sheet.list(officer);
  if (path === recordPath + ".csv") {
    if (!records.length) throw new ApiError(404, "no_records");
    return new Response(recordsCsv(records), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="GSI_Rekod.csv"'
      }
    });
  }
  return json({ records, settings: officer.settings });
}
var index_default = {
  async fetch(request, env) {
    const origin = request.headers.get("Origin");
    const headers = {
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
      "Referrer-Policy": "no-referrer",
      "Strict-Transport-Security": "max-age=31536000",
      Vary: "Origin, Access-Control-Request-Method, Access-Control-Request-Headers"
    };
    if (origin && origin === env.APP_ORIGIN) headers["Access-Control-Allow-Origin"] = origin;
    let response;
    try {
      if (origin && origin !== env.APP_ORIGIN) throw new ApiError(403, "origin_denied");
      const path = new URL(request.url).pathname;
      const key = path.startsWith(recordPath + "/") ? path.slice(recordPath.length + 1) : "";
      const methods = routes.get(path) ?? (recordKeyPattern.test(key) ? ["DELETE"] : null);
      if (!methods) throw new ApiError(404, "not_found");
      if (request.method === "OPTIONS") {
        const requestedMethod = request.headers.get("Access-Control-Request-Method");
        if (!methods.includes(requestedMethod)) throw new ApiError(405, "method_not_allowed");
        headers["Access-Control-Allow-Methods"] = methods.join(", ");
        headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type";
        headers["Access-Control-Max-Age"] = "600";
        response = new Response(null, { status: 204 });
      } else {
        if (!methods.includes(request.method)) throw new ApiError(405, "method_not_allowed");
        response = await handle(request, env, path, request.method);
      }
    } catch (error) {
      const failure = sheetsFailure(error);
      response = failure instanceof ApiError ? json({ error: failure.code, ...sheetsDiagnostics(error, env) }, failure.status) : json({ error: "internal_error" }, 500);
    }
    for (const [key, value] of Object.entries(headers)) response.headers.set(key, value);
    return response;
  }
};
export {
  index_default as default
};
