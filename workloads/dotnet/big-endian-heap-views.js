// Prepended to dotnet.native.js by build.sh. The .NET runtime's JS reads and
// writes the wasm memory through typed-array views, which use the host byte
// order. On big-endian hosts, wrap them so that element access is little-endian.
var __wasmHeapIsLE = new Uint8Array(new Uint16Array([1]).buffer)[0] === 1;
function __wasmHeapView(Ctor, buffer) {
  var view = new Ctor(buffer);
  if (__wasmHeapIsLE) return view;
  var kind = Ctor.name.slice(0, -"Array".length), size = Ctor.BYTES_PER_ELEMENT;
  var data = new DataView(buffer), getter = "get" + kind, setter = "set" + kind;
  var isIndex = (prop) => typeof prop === "string" && prop.length > 0 &&
      prop.charCodeAt(0) >= 48 && prop.charCodeAt(0) <= 57;
  return new Proxy(view, {
    get(target, prop) {
      if (isIndex(prop)) {
        var offset = prop * size;
        return offset + size <= data.byteLength ? data[getter](offset, true) : undefined;
      }
      var value = target[prop];
      return typeof value === "function" ? value.bind(target) : value;
    },
    set(target, prop, value) {
      if (isIndex(prop)) {
        var offset = prop * size;
        if (offset + size <= data.byteLength) data[setter](offset, value, true);
      } else {
        target[prop] = value;
      }
      return true;
    },
  });
}
