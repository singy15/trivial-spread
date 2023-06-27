const { createApp } = Vue;

function loadStorage() {
  app.$refs.spread.setJson(JSON.parse(localStorage.getItem("/trivial-spread/data")), {autodef:true});
}

function saveStorage(data) {
  localStorage.setItem("/trivial-spread/data", JSON.stringify(app.$refs.spread.getJson()));
}

function createElementFromString(html) {
  let el = (new DOMParser()).parseFromString(html,"text/html").body.children[0];
  return el;
}

function clickChk(irow, icol, id) {
  app.$refs.spread.data[irow][icol] = document.querySelector("#" + id).checked;
}

let app = createApp({
  components: {
    "trivial-spread" : trivialSpread
  },
  data() {
    return { 
    };
  },
  methods: {
    onDatachanged() {
      console.log("changed");
    },
    onSelectcell(data) {
      console.log("selectcell", data);
    }
  },
  mounted() { 
    this.$refs.spread.setColumnDefs([
      { width: 60 },
      { width: 40, propertyName: "id", text: "id", 
        columnStyler: () => { return { textAlign: "center"}; }, 
        columnType: "string", 
      },
      { width: 100, propertyName: "desc", text: "desc", 
        columnStyler: () => { return { textAlign: "left"}; }, 
        columnType: "string", 
      },
      // { width: 50, propertyName: "done", text: "done", 
      //   columnStyler: () => { return { textAlign: "center"}; },
      //   columnType: "boolean",
      //   // columnFormatter: (row,col,val,def) => {
      //   //   if(val) {
      //   //     return `<input type="checkbox" checked/>`;
      //   //   } else {
      //   //     return `<input type="checkbox"/>`;
      //   //   }
      //   // },
      //   columnFormatter: (row,col,val,def) => {
      //     return '';
      //   },
      //   columnEditor: {
      //     template: (row, col, val, def) => {
      //       return `<input type="checkbox" id="chk-${row}-${col}" ${(val)? 'checked' : ''} onclick="clickChk(${row}, ${col}, 'chk-${row}-${col}')">`;
      //     },
      //     containerStyle: (row, col, val, def) => {
      //       return { textAlign: 'center' };
      //     }
      //   }
      // },
    ]);
    this.$refs.spread.setJson(
      [
        { id: "1", desc: "formatterに対応", done: true },
        { id: "2", desc: "editorに対応", done: true },
        { id: "3", desc: `columnEditorのリファクタリング
abc
xyz`, done: false },
        { id: "4", desc: "", done: false },
        { id: "", desc: "", done: false },
        { id: "", desc: "", done: false },
        { id: "", desc: "", done: false },
      ],
      {
        // autodef: true
      }
    );
  }
}).mount('#app');

