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
  mounted() { }
}).mount('#app');

