import{cu as e,ou as t,su as n,uu as r}from"./index-CbJ1khl8.js";import{t as i}from"./jszip.min-BlTo8JMk.js";var a=e({__assign:()=>k,__asyncDelegator:()=>x,__asyncGenerator:()=>b,__asyncValues:()=>S,__await:()=>y,__awaiter:()=>d,__classPrivateFieldGet:()=>E,__classPrivateFieldSet:()=>D,__createBinding:()=>p,__decorate:()=>c,__exportStar:()=>m,__extends:()=>o,__generator:()=>f,__importDefault:()=>T,__importStar:()=>w,__makeTemplateObject:()=>C,__metadata:()=>u,__param:()=>l,__read:()=>g,__rest:()=>s,__spread:()=>_,__spreadArrays:()=>v,__values:()=>h});function o(e,t){O(e,t);function n(){this.constructor=e}e.prototype=t===null?Object.create(t):(n.prototype=t.prototype,new n)}function s(e,t){var n={};for(var r in e)Object.prototype.hasOwnProperty.call(e,r)&&t.indexOf(r)<0&&(n[r]=e[r]);if(e!=null&&typeof Object.getOwnPropertySymbols==`function`)for(var i=0,r=Object.getOwnPropertySymbols(e);i<r.length;i++)t.indexOf(r[i])<0&&Object.prototype.propertyIsEnumerable.call(e,r[i])&&(n[r[i]]=e[r[i]]);return n}function c(e,t,n,r){var i=arguments.length,a=i<3?t:r===null?r=Object.getOwnPropertyDescriptor(t,n):r,o;if(typeof Reflect==`object`&&typeof Reflect.decorate==`function`)a=Reflect.decorate(e,t,n,r);else for(var s=e.length-1;s>=0;s--)(o=e[s])&&(a=(i<3?o(a):i>3?o(t,n,a):o(t,n))||a);return i>3&&a&&Object.defineProperty(t,n,a),a}function l(e,t){return function(n,r){t(n,r,e)}}function u(e,t){if(typeof Reflect==`object`&&typeof Reflect.metadata==`function`)return Reflect.metadata(e,t)}function d(e,t,n,r){return new(n||=Promise)(function(i,a){function o(e){try{c(r.next(e))}catch(e){a(e)}}function s(e){try{c(r.throw(e))}catch(e){a(e)}}function c(e){e.done?i(e.value):function(e){return e instanceof n?e:new n(function(t){t(e)})}(e.value).then(o,s)}c((r=r.apply(e,t||[])).next())})}function f(e,t){var n={label:0,sent:function(){if(a[0]&1)throw a[1];return a[1]},trys:[],ops:[]},r,i,a,o={next:s(0),throw:s(1),return:s(2)};return typeof Symbol==`function`&&(o[Symbol.iterator]=function(){return this}),o;function s(e){return function(t){return c([e,t])}}function c(o){if(r)throw TypeError(`Generator is already executing.`);for(;n;)try{if(r=1,i&&(a=o[0]&2?i.return:o[0]?i.throw||((a=i.return)&&a.call(i),0):i.next)&&!(a=a.call(i,o[1])).done)return a;switch(i=0,a&&(o=[o[0]&2,a.value]),o[0]){case 0:case 1:a=o;break;case 4:return n.label++,{value:o[1],done:!1};case 5:n.label++,i=o[1],o=[0];continue;case 7:o=n.ops.pop(),n.trys.pop();continue;default:if(a=n.trys,!(a=a.length>0&&a[a.length-1])&&(o[0]===6||o[0]===2)){n=0;continue}if(o[0]===3&&(!a||o[1]>a[0]&&o[1]<a[3])){n.label=o[1];break}if(o[0]===6&&n.label<a[1]){n.label=a[1],a=o;break}if(a&&n.label<a[2]){n.label=a[2],n.ops.push(o);break}a[2]&&n.ops.pop(),n.trys.pop();continue}o=t.call(e,n)}catch(e){o=[6,e],i=0}finally{r=a=0}if(o[0]&5)throw o[1];return{value:o[0]?o[1]:void 0,done:!0}}}function p(e,t,n,r){r===void 0&&(r=n),e[r]=t[n]}function m(e,t){for(var n in e)n!=="default"&&!t.hasOwnProperty(n)&&(t[n]=e[n])}function h(e){var t=typeof Symbol==`function`&&Symbol.iterator,n=t&&e[t],r=0;if(n)return n.call(e);if(e&&typeof e.length==`number`)return{next:function(){return e&&r>=e.length&&(e=void 0),{value:e&&e[r++],done:!e}}};throw TypeError(t?`Object is not iterable.`:`Symbol.iterator is not defined.`)}function g(e,t){var n=typeof Symbol==`function`&&e[Symbol.iterator];if(!n)return e;var r=n.call(e),i,a=[],o;try{for(;(t===void 0||t-->0)&&!(i=r.next()).done;)a.push(i.value)}catch(e){o={error:e}}finally{try{i&&!i.done&&(n=r.return)&&n.call(r)}finally{if(o)throw o.error}}return a}function _(){for(var e=[],t=0;t<arguments.length;t++)e=e.concat(g(arguments[t]));return e}function v(){for(var e=0,t=0,n=arguments.length;t<n;t++)e+=arguments[t].length;for(var r=Array(e),i=0,t=0;t<n;t++)for(var a=arguments[t],o=0,s=a.length;o<s;o++,i++)r[i]=a[o];return r}function y(e){return this instanceof y?(this.v=e,this):new y(e)}function b(e,t,n){if(!Symbol.asyncIterator)throw TypeError(`Symbol.asyncIterator is not defined.`);var r=n.apply(e,t||[]),i,a=[];return i={},o(`next`),o(`throw`),o(`return`),i[Symbol.asyncIterator]=function(){return this},i;function o(e){r[e]&&(i[e]=function(t){return new Promise(function(n,r){a.push([e,t,n,r])>1||s(e,t)})})}function s(e,t){try{c(r[e](t))}catch(e){d(a[0][3],e)}}function c(e){e.value instanceof y?Promise.resolve(e.value.v).then(l,u):d(a[0][2],e)}function l(e){s(`next`,e)}function u(e){s(`throw`,e)}function d(e,t){e(t),a.shift(),a.length&&s(a[0][0],a[0][1])}}function x(e){var t={},n;return r(`next`),r(`throw`,function(e){throw e}),r(`return`),t[Symbol.iterator]=function(){return this},t;function r(r,i){t[r]=e[r]?function(t){return(n=!n)?{value:y(e[r](t)),done:r===`return`}:i?i(t):t}:i}}function S(e){if(!Symbol.asyncIterator)throw TypeError(`Symbol.asyncIterator is not defined.`);var t=e[Symbol.asyncIterator],n;return t?t.call(e):(e=typeof h==`function`?h(e):e[Symbol.iterator](),n={},r(`next`),r(`throw`),r(`return`),n[Symbol.asyncIterator]=function(){return this},n);function r(t){n[t]=e[t]&&function(n){return new Promise(function(r,i){n=e[t](n),function(e,t,n,r){Promise.resolve(r).then(function(t){e({value:t,done:n})},t)}(r,i,n.done,n.value)})}}}function C(e,t){return Object.defineProperty?Object.defineProperty(e,"raw",{value:t}):e.raw=t,e}function w(e){if(e&&e.__esModule)return e;var t={};if(e!=null)for(var n in e)Object.hasOwnProperty.call(e,n)&&(t[n]=e[n]);return t.default=e,t}function T(e){return e&&e.__esModule?e:{default:e}}function E(e,t){if(!t.has(e))throw TypeError(`attempted to get private field on non-instance`);return t.get(e)}function D(e,t,n){if(!t.has(e))throw TypeError(`attempted to set private field on non-instance`);return t.set(e,n),n}var O,k,A=n((()=>{O=function(e,t){return O=Object.setPrototypeOf||{__proto__:[]}instanceof Array&&function(e,t){e.__proto__=t}||function(e,t){for(var n in t)t.hasOwnProperty(n)&&(e[n]=t[n])},O(e,t)},k=function(){return(k=Object.assign||function(e){for(var t,n=1,r=arguments.length;n<r;n++)for(var i in t=arguments[n])Object.prototype.hasOwnProperty.call(t,i)&&(e[i]=t[i]);return e}).apply(this,arguments)}})),j=t((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.documentTemplate=e.defaultMargins=void 0,e.defaultMargins={top:1440,right:1440,bottom:1440,left:1440,header:720,footer:720,gutter:0},e.documentTemplate=function(e,t,n,r){return`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document
  xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
  xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"
  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
  xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
  xmlns:ns6="http://schemas.openxmlformats.org/schemaLibrary/2006/main"
  xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"
  xmlns:ns8="http://schemas.openxmlformats.org/drawingml/2006/chartDrawing"
  xmlns:dgm="http://schemas.openxmlformats.org/drawingml/2006/diagram"
  xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"
  xmlns:ns11="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing"
  xmlns:dsp="http://schemas.microsoft.com/office/drawing/2008/diagram"
  xmlns:ns13="urn:schemas-microsoft-com:office:excel"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:v="urn:schemas-microsoft-com:vml"
  xmlns:w10="urn:schemas-microsoft-com:office:word"
  xmlns:ns17="urn:schemas-microsoft-com:office:powerpoint"
  xmlns:odx="http://opendope.org/xpaths"
  xmlns:odc="http://opendope.org/conditions"
  xmlns:odq="http://opendope.org/questions"
  xmlns:odi="http://opendope.org/components"
  xmlns:odgm="http://opendope.org/SmartArt/DataHierarchy"
  xmlns:ns24="http://schemas.openxmlformats.org/officeDocument/2006/bibliography"
  xmlns:ns25="http://schemas.openxmlformats.org/drawingml/2006/compatibility"
  xmlns:ns26="http://schemas.openxmlformats.org/drawingml/2006/lockedCanvas">
  <w:body>
    <w:altChunk r:id="htmlChunk" />
    <w:sectPr>
      <w:pgSz w:w="`+e+`" w:h="`+t+`" w:orient="`+n+`" />
      <w:pgMar w:top="`+r.top+`"
               w:right="`+r.right+`"
               w:bottom="`+r.bottom+`"
               w:left="`+r.left+`"
               w:header="`+r.header+`"
               w:footer="`+r.footer+`"
               w:gutter="`+r.gutter+`"/>
    </w:sectPr>
  </w:body>
</w:document>
`}})),M=t((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.mhtDocumentTemplate=void 0,e.mhtDocumentTemplate=function(e,t){return`MIME-Version: 1.0
Content-Type: multipart/related;
    type="text/html";
    boundary="----=mhtDocumentPart"


------=mhtDocumentPart
Content-Type: text/html;
    charset="utf-8"
Content-Transfer-Encoding: quoted-printable
Content-Location: file:///C:/fake/document.html

`+e+`

`+t+`

------=mhtDocumentPart--
`}})),N=t((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.mhtPartTemplate=void 0,e.mhtPartTemplate=function(e,t,n,r){return`------=mhtDocumentPart
Content-Type: `+e+`
Content-Transfer-Encoding: `+t+`
Content-Location: `+n+`

`+r+`
`}})),P=t((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=(A(),r(a));t.__exportStar(j(),e),t.__exportStar(M(),e),t.__exportStar(N(),e)})),F=t((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.getMHTdocument=void 0;var t=P();e.getMHTdocument=function(e){var r=n(e),i=r.imageContentParts.join(`
`);return e=r.htmlSource.replace(/\=/g,`=3D`),t.mhtDocumentTemplate(e,i)};function n(e){var n=[];return/<img/g.test(e)&&(e=e.replace(/"data:(\w+\/\w+);(\w+),(\S+)"/g,function(e,r,i,a){var o=n.length,s=r.split(`/`)[1],c=`file:///C:/fake/image`+o+`.`+s;return n.push(t.mhtPartTemplate(r,i,c,a)),`"`+c+`"`})),{htmlSource:e,imageContentParts:n}}})),I=t((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.contentTypesXml=void 0,e.contentTypesXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType=
    "application/vnd.openxmlformats-package.relationships+xml" />
  <Override PartName="/word/document.xml" ContentType=
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/afchunk.mht" ContentType="message/rfc822"/>
</Types>
`})),L=t((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.documentXmlRels=void 0,e.documentXmlRels=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/aFChunk"
    Target="/word/afchunk.mht" Id="htmlChunk" />
</Relationships>
`})),R=t((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.relsXml=void 0,e.relsXml=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship
      Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument"
      Target="/word/document.xml" Id="R09c83fafc067488e" />
</Relationships>
`})),z=t((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=(A(),r(a));t.__exportStar(I(),e),t.__exportStar(L(),e),t.__exportStar(R(),e)})),B=t((e=>{Object.defineProperty(e,"__esModule",{value:!0});var t=typeof Symbol==`function`&&typeof Symbol.iterator==`symbol`?function(e){return typeof e}:function(e){return e&&typeof Symbol==`function`&&e.constructor===Symbol&&e!==Symbol.prototype?`symbol`:typeof e},n=typeof window<`u`&&window.document!==void 0,r=(typeof self>`u`?`undefined`:t(self))===`object`&&self.constructor&&self.constructor.name===`DedicatedWorkerGlobalScope`,i=typeof process<`u`&&process.versions!=null&&process.versions.node!=null;e.isBrowser=n,e.isWebWorker=r,e.isNode=i,e.isJsDom=function(){return typeof window<`u`&&window.name===`nodejs`||navigator.userAgent.includes(`Node.js`)||navigator.userAgent.includes(`jsdom`)}})),V=t((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.addFiles=e.generateDocument=void 0;var t=(A(),r(a)),n=F(),i=z(),o=P(),s=B(),c={orientation:`portrait`,margins:{}};function l(e,n){return t.__assign(t.__assign({},e),n)}e.generateDocument=function(e){return t.__awaiter(this,void 0,void 0,function(){var n;return t.__generator(this,function(t){switch(t.label){case 0:return[4,e.generateAsync({type:`arraybuffer`})];case 1:return n=t.sent(),s.isBrowser?[2,new Blob([n],{type:`application/vnd.openxmlformats-officedocument.wordprocessingml.document`})]:[2,new Buffer(new Uint8Array(n))]}})})};function u(e){return s.isBrowser?new Blob([e]):new Buffer(e,`utf-8`)}e.addFiles=function(e,t,r){var a=l(c,r);return e.file(`[Content_Types].xml`,u(i.contentTypesXml),{createFolders:!1}),e.folder(`_rels`).file(`.rels`,u(i.relsXml),{createFolders:!1}),e.folder(`word`).file(`document.xml`,function(e){var t=e.orientation,n=e.margins,r=l(o.defaultMargins,n),i=0,a=0;return t===`landscape`?(a=12240,i=15840):(i=12240,a=15840),o.documentTemplate(i,a,t,r)}(a),{createFolders:!1}).file(`afchunk.mht`,n.getMHTdocument(t),{createFolders:!1}).folder(`_rels`).file(`document.xml.rels`,u(i.documentXmlRels),{createFolders:!1})}})),H=t((e=>{Object.defineProperty(e,"__esModule",{value:!0}),e.asBlob=void 0;var t=(A(),r(a)),n=V(),o=i();e.asBlob=function(e,r){return r===void 0&&(r={}),t.__awaiter(this,void 0,void 0,function(){var i;return t.__generator(this,function(t){switch(t.label){case 0:return i=new o,n.addFiles(i,e,r),[4,n.generateDocument(i)];case 1:return[2,t.sent()]}})})}}));export default H();