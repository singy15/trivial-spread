const { createApp } = Vue;

function loadStorage() {
  app.$refs.spread.setJson(JSON.parse(localStorage.getItem("/nanospread/data")), {autodef:true});
}

function saveStorage(data) {
  localStorage.setItem("/nanospread/data", JSON.stringify(app.$refs.spread.getJson()));
}

let app = createApp({
  components: {
    "nanospread" : nanospread
  },
  data() {
    return { 
    };
  },
  mounted() { 
    this.$refs.spread.setColumnDefs([
      { width: 60 },
      { width: 40, propertyName: "id", text: "id", 
        columnStyler: () => { return { textAlign: "center"}; }, 
        columnType: "number", 
      },
      { width: 400, propertyName: "desc", text: "desc", 
        columnStyler: () => { return { textAlign: "left"}; }, 
        columnType: "string", 
      },
      { width: 50, propertyName: "done", text: "done", 
        columnStyler: () => { return { textAlign: "center"}; },
        columnType: "boolean",
        columnFormatter: (row,col,val,def) => {
          if(val) {
            return `<input type="checkbox" checked/>`;
          } else {
            return `<input type="checkbox"/>`;
          }
        }
      },
    ]);
    this.$refs.spread.setJson(
      [
        { id: 1, desc: "formatterに対応", done: false },
        { id: 2, desc: "", done: false },
        { id: 3, desc: "", done: false },
        { id: 4, desc: "", done: false },
      ],
      {
        // autodef: true
      }
    );
  }
}).mount('#app');

