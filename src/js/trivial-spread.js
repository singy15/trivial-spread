import '../css/trivial-spread.css';


let defaults = {
  defLeftTop : { height: 30, width: 50, textAlign: 'center', verticalAlign: 'top', text: '' },
  defColHeader : { width: 100, textAlign: 'center', text: '' },
  defRowHeader : { height: -1, text: '', textAlign: 'center', minHeight: 20 },
  defData : {},
};

let trivialSpread = {
  data() {
    return {
      data : [],
      defaults : {
        rowHeight: 20,
        columnWidth: 100,
      },
      defs : this.createDefaultDef([]),
      row : 0,
      col : 0,
      rangeRow: null,
      rangeCol: null,
      editing : null,
      lockTextarea : false,
      valueBeforeEdit : null,
      typeBeforeEdit : null,
      dragcell : null,
      dragstart : null,
      initSize : null,
      dragend : null,
      clipboard : false,
      clipboardContents : null,
      rangeStart : null,
      autodef : true,
    };
  },
  computed: { 
    countRows() {
      return this.data.length;
    },
    countColumns() {
      return this.defs[0].length - 1;
    },
  },
  watch: { },
  methods: { 
    setDef(irow,icol,val,preserve = false) {
      if(preserve) {
        Object.assign(this.defs[irow+1][icol+1], val);
      } else {
        this.defs[irow+1][icol+1] = val;
      }
    },
    getDef(irow,icol) {
      if(((irow + 1) >= this.defs.length)) {
        if(icol === 0) {
          return { height: -1 };
        } else {
          return { width: 100 };
        }
      }

      return this.defs[irow+1][icol+1];
    },
    createDefaultDef(data) {
      let defaultLeftTop = { height: -1, width: 50, textAlign: 'center', text: '' };
      let defaultColHeader = { height: -1, width: 100, textAlign: 'left', text: '' };
      let defaultRowHeader = { height: -1, text: '' };
      let defaultData = {};

      let defs = [];

      if(data.length === 0) {
        /* default */
        return [
          [
            Object.assign({},defaultLeftTop),
            Object.assign({},defaultColHeader),
          ],
          [
            Object.assign({},defaultRowHeader),
            Object.assign({},defaultData),
          ],
        ];
      } else {
        /* Create from data */
        defs.push([
          Object.assign({},defaultLeftTop),
          ...(data[0].map((x,i) => { 
            return Object.assign({},defaultColHeader);
          }))
        ]);

        for(let i = 0; i < data.length; i++) {
          defs.push([
            Object.assign({},defaultRowHeader),
            ...(data[0].map(x => { 
              return Object.assign({},defaultData); 
            }))
          ]);
        }
      }

      return defs;
    },
    cellStyle(irow, icol) {
      let style = {};

      // style.height = (this.getDef(irow,-1).height).toString() + "px";
      style.width = (this.getDef(-1,icol).width).toString() + "px";
      style.verticalAlign = "middle";
      style.textAlign = "left";
      style.color = "#222";
      // style.lineHeight = (this.getDef(irow,-1).height).toString() + "px";
      style.position = "relative";

      if(irow === (-1) || icol === (-1)) {
        style.backgroundColor = "#f0f0f0";
      }

      if(this.defs[irow+1][0].height >= 0) {
        style.height = this.defs[irow+1][0].height.toString() + 'px';
      } else {
        style.minHeight = defaults.defRowHeader.minHeight.toString() + 'px';
      }

      if(this.rangeRow != null && this.rangeCol != null) {
        let rRange = [this.row,this.rangeRow].sort();
        let cRange = [this.col,this.rangeCol].sort();
        if(rRange[0] <= irow && irow <= rRange[1] && cRange[0] <= icol && icol <= cRange[1]
          && !(irow === this.row && icol === this.col)) {
          style.backgroundColor = "#f0f8ff";
          //style.backgroundColor = "#005eff";
        }
      }

      return style;
    },
    baseStyle(irow, icol) {
      let style = {
        // height : (this.getDef(irow,-1).height).toString() + "px",
        width : (this.getDef(-1,icol).width).toString() + "px",
        // position : "absolute",
        top : "0px",
        left : "0px",
        fontFamily: "inherit",
        fontSize: "12px",
        lineHeight: "12px", //(this.getDef(irow,-1).height).toString() + "px",
        position: "absolute",
        minHeight: defaults.defRowHeader.minHeight.toString() + 'px',
      };

      return style;
    },
    textareaStyle(irow, icol) {
      let style = {
        // height : "100%", //(this.getDef(irow,-1).height).toString() + "px",
        width : (this.getDef(-1,icol).width).toString() + "px",
        position : "absolute",
        top : "0px",
        left : "0px",
        textAlign : (this.getDef(irow,icol).textAlign)? this.getDef(irow,icol).textAlign : 'left',
        userSelect : "none",
        fontFamily: "inherit",
        fontSize: "12px",
        lineHeight: "12px", //(this.getDef(irow,-1).height).toString() + "px",
      };

      if(this.isEditing(irow,icol)) {
        style.caretColor = "#000";
        style.cursor = "text";
        style.backgroundColor = "transparent";
        style.opacity = 1.0;
      } else {
        style.caretColor = "transparent";
        style.cursor = "default";
        style.backgroundColor = "transparent";
        style.opacity = 0.0;
      }

      if(this.rangeRow != null && this.rangeCol != null) {
        let rRange = [this.row,this.rangeRow].sort();
        let cRange = [this.col,this.rangeCol].sort();
        if(rRange[0] <= irow && irow <= rRange[1] && cRange[0] <= icol && icol <= cRange[1]
          && !(irow === this.row && icol === this.col)) {
          style.backgroundColor = "#f0f8ff";
          // style.backgroundColor = "#005eff";
        }
      }

      /* Set style by columnStyler */
      if(this.defs[0][icol+1].columnStyler) {
        Object.assign(style, 
          this.defs[0][icol+1].columnStyler(
            irow, icol, this.data[irow][icol], this.defs[0][icol+1]));
      }

      /* Set style by styler */
      if(this.defs[irow+1][icol+1].styler) {
        Object.assign(style, 
          this.defs[irow+1][icol+1].styler(
            irow, icol, this.data[irow][icol], this.defs[irow+1][icol+1]));
      }

      return style;
    },
    displayStyle(irow, icol) {
      let style = {
        display: "inline-block",
        padding: "2px",
        // position: "absolute",
        top: "0px",
        left: "0px",
        /*fontFamily: "monospace",*/
        fontSize: "12px",
        // lineHeight: this.defs[irow+1][0].height.toString() + 'px',
        lineHeight: "12px",
        // textWrap: 'nowrap',
        whiteSpace: 'break-spaces',
        // whitespace
        width: this.defs[0][icol+1].width.toString() + 'px',
        // height: this.defs[irow+1][0].height.toString() + 'px',
        minHeight: defaults.defRowHeader.minHeight.toString() + 'px',
        textAlign: (this.defs[irow+1][icol+1].textAlign)? this.defs[irow+1][icol+1].textAlign : 'left',
      };

      // if(this.defs[irow+1][0].height >= 0) {
      //   style.height = this.defs[irow+1][0].height.toString() + 'px';
      // }

      if(this.isEditing(irow,icol)) {
        style.visibility = "hidden";
      }

      if(this.rangeRow != null && this.rangeCol != null) {
        let rRange = [this.row,this.rangeRow].sort();
        let cRange = [this.col,this.rangeCol].sort();
        if(rRange[0] <= irow && irow <= rRange[1] && cRange[0] <= icol && icol <= cRange[1]
          && !(irow === this.row && icol === this.col)) {
          style.backgroundColor = "#f0f8ff";
          //style.backgroundColor = "#005eff";
        }
      }

      /* Set style by columnStyler */
      if(this.defs[0][icol+1].columnStyler) {
        Object.assign(style, 
          this.defs[0][icol+1].columnStyler(
            irow, icol, this.data[irow][icol], this.defs[0][icol+1]));
      }

      /* Set style by styler */
      if(this.defs[irow+1][icol+1].styler) {
        Object.assign(style, 
          this.defs[irow+1][icol+1].styler(
            irow, icol, this.data[irow][icol], this.defs[irow+1][icol+1]));
      }

      return style;
    },
    eventClick(cell, irow, icol, event) {
      this.selectCell(irow,icol, event.shiftKey);
    },
    cellClass(irow, icol) {
      let cls = [];
      if(irow === this.row && icol === this.col) {
        cls.push("double");
      }
      return cls.join(" ");
    },
    eventMousedown(cell, irow, icol, event) {
      if(event.detail <= 1) {
        if(!this.isEditing(irow,icol)) {
          this.endEdit();
        }

        return;
      } else if(event.detail > 1) {
        this.startEdit(irow,icol);
      }

      event.preventDefault();
    },
    eventKeydown(cell, irow, icol, event) {
      // console.log(event);
      if(this.isEditing(irow,icol)) {
        if(event.isComposing === false && event.keyCode === 27) {
          this.cancelEdit();
          event.preventDefault();
          return;
        }

        if(event.isComposing === false && event.keyCode === 13 && event.shiftKey === false && event.ctrlKey === false) {
          event.preventDefault();
          this.endEdit();
          this.moveCursor(1,0,false);
          return;
        }
        else if(event.isComposing === false && event.keyCode === 13 && event.shiftKey === false && event.ctrlKey === true) {
          event.preventDefault();
          this.endEdit();
          this.selection().map(x => {
            this.data[x.row][x.col] = this.data[this.row][this.col];
          });
          return;
        }
        else if(event.keyCode === 9 && event.shiftKey === false) {
          event.preventDefault();
          this.endEdit();
          this.moveCursor(0,1,false);
          return;
        }
        else if(event.isComposing === false && event.keyCode === 13 && event.shiftKey === true && event.ctrlKey === false) {
          // let area = event.target;
          // let text = event.target.value;
          // let origSelectionStart = area.selectionStart;
          // let origSelectionEnd = area.selectionEnd;
          // this.data[irow][icol] = area.value.substr(0, area.selectionStart) + "\r\n" + area.value.substr(area.selectionStart);
          // // area.value = area.value.substr(0, area.selectionStart) + "\r\n" + area.value.substr(area.selectionStart);
          // area.selectionStart = origSelectionStart;
          // area.selectionEnd = origSelectionEnd;
          // event.preventDefault();
        }
        return;
      } else if(this.editing != null) {
      } else if(this.editing == null) {
        if([9,13,37,38,39,40,16,17].indexOf(event.keyCode) === (-1) 
          && event.ctrlKey === false && event.altKey === false) {
          this.startEdit(irow,icol,true);
          return;
        }

        if(event.keyCode === 37) {
          this.moveCursor(0,-1, event.shiftKey);
        }
        if(event.keyCode === 38) {
          this.moveCursor(-1,0, event.shiftKey);
        }
        if(event.keyCode === 39) {
          this.moveCursor(0,1, event.shiftKey);
        }
        if(event.keyCode === 40) {
          this.moveCursor(1,0, event.shiftKey);
        }

        if(event.keyCode === 13 && event.shiftKey === false && event.ctrlKey === false
          && this.row === (this.countRows - 1)) {
          this._appendRow();
          this.emitDatachanged();
        }

        if(event.keyCode === 13 && event.shiftKey === false && event.ctrlKey === false) {
          this.moveCursor(1,0,false);
        }

        // Copy : Ctrl + C
        if(event.keyCode === 67 && event.ctrlKey === true) {
          this.clipboard = true;
          this.clipboardContents = this.selectionData();
        }

        // Cut : Ctrl + X
        if(event.keyCode === 88 && event.ctrlKey === true) {
          this.clipboard = true;
          this.clipboardContents = this.selectionData();
          this.selection().map(x => {
            this.setValue(x.row, x.col, null);
          });
          this.emitDatachanged();
        }

        // Paste : Ctrl + V
        if(event.keyCode === 86 && event.ctrlKey === true && this.clipboard) {
          let d = this.clipboardContents;
          if(d.length === 1 && d[0].length === 1) {
            this.selection().map(x => {
              this.setValue(x.row, x.col, d[0][0]);
            });
            this.emitDatachanged();
          } else {
            for(let r = 0; r < d.length; r++) {
              for(let c = 0; c < d[r].length; c++) {
                this.setValue(this.row + r, this.col + c, d[r][c]);
              }
            }
            this.emitDatachanged();
          }
        }

        // Start editing
        if(event.keyCode === 13 && event.shiftKey === true) {
          event.preventDefault();
          this.startEdit(this.row,this.col);
          return;
        }

        event.preventDefault();
      }
    },
    isEditing(irow,icol) {
      return this.editing && this.editing.row === irow && this.editing.col === icol;
    },
    startEdit(irow,icol,clearValue = false) {
      this.valueBeforeEdit = this.data[irow][icol];
      if(this.defs[irow+1][icol+1].type) {
        this.typeBeforeEdit = this.defs[irow+1][icol+1].type;
      }
      else if(this.defs[0][icol+1].columnType) {
        this.typeBeforeEdit = this.defs[0][icol+1].columnType;
      } else {
        this.typeBeforeEdit = typeof(this.data[irow][icol]);
        if((typeof(this.data[irow][icol]) === "object") && (this.data[irow][icol] instanceof Date)) {
          this.typeBeforeEdit = "date";
        }
      }
      if(clearValue) {
        this.data[irow][icol] = "";
      }
      this.editing = { row : irow, col : icol };
    },
    emitDatachanged() {
      this.$emit("datachanged",null);
    },
    emitSelectcell() {
      this.$emit("selectcell",{ row: this.row, col: this.col});
    },
    endEdit() {
      if(this.editing != null) {
        let val = this.textarea(this.editing.row, this.editing.col).value;
        let typedVal = null;
        if(this.typeBeforeEdit === "number") {
          typedVal = Number(val);
          if(isNaN(typedVal)) {
            typedVal = null;
          }
        }
        else if(this.typeBeforeEdit === "string") {
          typedVal = String(val);
        }
        else if(this.typeBeforeEdit === "boolean") {
          if(val === "true") {
            typedVal = true;
          } else if(val === "false") {
            typedVal = false;
          } else {
            typedVal = Boolean(val);
          }
        }
        else if(this.typeBeforeEdit === "object") {
          typedVal = val;
        }
        else if(this.typeBeforeEdit === "date") {
          typedVal = new Date(val);
        }
        else {
          typedVal = val;
        }
        this.data[this.editing.row][this.editing.col] = typedVal;
        this.valueBeforeEdit = null;
        this.typeBeforeEdit = null;
        this.editing = null;
        this.emitDatachanged();
      }
    },
    cancelEdit() {
      if(this.editing != null) {
        this.data[this.editing.row][this.editing.col] = this.valueBeforeEdit;
        this.valueBeforeEdit = null;
        this.typeBeforeEdit = null;
        this.editing = null;
      }
    },
    selectCell(irow, icol, areaSelecting = false) {
      if(irow < 0 || irow >= this.countRows 
        || icol < 0 || icol >= this.countColumns) { return; }
      this.row = irow;
      this.col = icol;
      if(!areaSelecting) {
        this.rangeRow = irow;
        this.rangeCol = icol;
      }
      let textarea = this.textarea(irow,icol);
      if(textarea) {
        textarea.focus();
      }

      this.emitSelectcell();
    },
    moveCursor(row,col, areaSelecting = false) {
      let nrow = this.row + row;
      let ncol = this.col + col;

      if(nrow < 0) { nrow = 0; }
      if(nrow >= this.countRows) { nrow = this.countRows - 1; }
      if(ncol < 0) { ncol = 0; }
      if(ncol >= this.countColumns) { ncol = this.countColumns - 1; }

      this.selectCell(nrow, ncol, areaSelecting);
    },
    selection() {
      let cells = [];
      if(this.rangeRow != null && this.rangeCol != null) {
        let rRange = [this.row,this.rangeRow].sort();
        let cRange = [this.col,this.rangeCol].sort();
        for(let r = rRange[0]; r <= rRange[1]; r++) {
          for(let c = cRange[0]; c <= cRange[1]; c++) {
            cells.push({ row: r, col: c });
          }
        }
      } else {
        cells.push({ row: this.row, col: this.col });
      }

      return cells;
    },
    isValidCell(irow,icol) {
      return (irow >= 0) && (irow < this.countRows) 
        && (icol => 0) && (icol < this.countColumns);
    },
    setValue(irow,icol,val) {
      if(this.isValidCell(irow,icol)) {
        this.data[irow][icol] = val;
      }
    },
    selectionData() {
      let data = [];
      if(this.rangeRow != null && this.rangeCol != null) {
        let rRange = [this.row,this.rangeRow].sort();
        let cRange = [this.col,this.rangeCol].sort();

        for(let r = rRange[0]; r <= rRange[1]; r++) {
          let row = [];
          for(let c = cRange[0]; c <= cRange[1]; c++) {
            row.push(this.data[r][c]);
          }
          data.push(row);
        }
      } else {
        data = [[this.data[this.row][this.col]]];
      } 

      return data;
    },
    textarea(irow,icol) {
      return this.$refs.textarea[this.countColumns * irow + icol];
    },
    _insertRow(before, data) {
      let defaultRowHeader = { height: -1, text: '' };
      let defaultData = {};

      this.defs.splice(before, 0, [
        Object.assign({},defaultRowHeader),
        ...(this.data[0].map(x => { 
          return Object.assign({},defaultData); 
        }))
      ]);

      this.data.splice(before, 0, [...(this.data[0].map(x => {
        return null;
      }))]);
    },
    _appendRow(data) {
      this._insertRow(this.data.length, data);
    },
    _deleteRow(index, count = 1) {
      this.data.splice(index, count);
      this.defs.splice(index + 1, count);
    },
    deleteRow(index, count = 1) {
      this._deleteRow(index, count);
      this.emitDatachanged();
    },
    appendRow(data) {
      this._appendRow(data);
      this.emitDatachanged();
    },
    insertRow(before, data) {
      this._insertRow(before, data);
      this.emitDatachanged();
    },
    setJson(json, opts) {
      this.data = [];

      if(opts && opts.autodef && json.length > 0) {
        this.defs = this.createDefFromJson(json);
      } else {
        this.defs = [this.defs[0]];
      }

      let keys = this.defs[0].slice(1).map(x => x.propertyName);

      for(let i = 0; i < json.length; i++) {
        this.defs.push([
          { height: -1 },
          ...(keys.map(k => { return {}; }))
        ]);
      }

      this.data = json.map((obj,i) => {
        return keys.map(k => {
          return obj[k];
        });
      });
    },
    getJson() {
      return this.data.map(row => {
        let obj = {};
        row.map((val, icol) => {
          obj[this.getDef(-1,icol).propertyName] = val;
        });
        return obj;
      });
    },
    signal(event, msg) {
      console.log(msg, event);
    },
    eventDragstartVert(irow,icol,event) {
      this.dragstart = { row: irow, col: icol, screenX: event.screenX, screenY: event.screenY };
    },
    eventDragVert(irow,icol,event) {
    },
    eventDragendVert(irow,icol,event) {
      this.dragend = { row: irow, col: icol, screenX: event.screenX, screenY: event.screenY };
      let diffX = this.dragend.screenX - this.dragstart.screenX;
      this.getDef(-1, icol).width = this.getDef(-1, icol).width + diffX;
    },
    eventDragstartHori(irow,icol,event) {
      this.dragstart = { row: irow, col: icol, screenX: event.screenX, screenY: event.screenY };
    },
    eventDragHori(irow,icol,event) {
    },
    eventDragendHori(irow,icol,event) {
      this.dragend = { row: irow, col: icol, screenX: event.screenX, screenY: event.screenY };
      let diffY = this.dragend.screenY - this.dragstart.screenY;
      this.getDef(irow, -1).height = this.getDef(irow, -1).height + diffY;
    },
    eventCellMousedown(event, irow, icol) {
      //console.log(event);
      this.rangeStart = { row: irow, col: icol };
    },
    eventCellMousemove(event, irow, icol) {
      //console.log(event);
      if(this.rangeStart) {
        this.row = irow;
        this.col = icol;
        this.rangeRow = this.rangeStart.row;
        this.rangeCol = this.rangeStart.col;
      }
    },
    eventCellMouseup(event, irow, icol) {
      //console.log(event);
      if(this.rangeStart) {
        this.row = irow;
        this.col = icol;
        this.rangeRow = this.rangeStart.row;
        this.rangeCol = this.rangeStart.col;
        this.rangeStart = null;
      }
    },
    setDefs(defs) {
      this.defs = defs;
    },
    setColumnDefs(columnDefs) {
      this.defs = [
        [
          ...(columnDefs.map((d,i) => {
            if(i === 0) {
              return Object.assign({}, defaults.defLeftTop, d);
            } else {
              return Object.assign({}, defaults.defColHeader,d);
            }
          }))
        ]
      ];
    },
    createDefFromJson(json) {
      return [
        [
          Object.assign({}, defaults.defLeftTop),
          ...Object.keys(json[0]).map(k => {
            return Object.assign({}, defaults.defColHeader,{
              propertyName:k,
            });
          })
        ]
      ];
    }
  },
  mounted() {
    
  },
  template: 
`
<table class="trivial-spread" :style="{ width: defs[0].reduce((m,x) => { return m+x.width; }, 0).toString() + 'px' }" >
  <tr>
    <!-- left top -->
    <td :style="cellStyle(-1, -1)" class="header row-header" style="z-index:10000;">
      <span style="display:inline-block; font-size:12px;">
        {{ defs[0][0].text }}
      </span>
    </td>
    <!-- col header -->
    <td v-for="(cell, icol) in defs[0].slice(1)" 
        :style="cellStyle(-1, icol)" class="header" >
        <span style="display:inline-block; font-size:12px;">
          {{ defs[0][icol+1].text }}
        </span>
        <span style="display:inline-block; position:absolute; 
            right:0px; top:0px; width:5px; background-color:transparent;
            cursor:col-resize;"
              :style="{height:this.getDef(-1,-1).height.toString()+'px'}"
            draggable="true"
            @drag="eventDragVert(-1,icol,$event)"
            @dragstart="eventDragstartVert(-1,icol,$event)"
            @dragend="eventDragendVert(-1,icol,$event)"
            ></span>
    </td>
  </tr>
  <tr v-for="(row, irow) in data">
    <!-- row header -->
    <td :style="cellStyle(irow, -1)" class="row-header" >
      <span style="display:inline-block; padding:2px;
                   top:0px; left:0px; font-family:monospace;">
        {{ defs[irow+1][0].text }}
      </span>
      <span style="display:inline-block; position:absolute;
          left:0px; bottom:0px; height:5px; background-color:transparent;
          cursor:row-resize;"
            :style="{width:this.getDef(-1,-1).width.toString()+'px'}"
          draggable="true"
          @drag="eventDragHori(irow,-1,$event)"
          @dragstart="eventDragstartHori(irow,-1,$event)"
          @dragend="eventDragendHori(irow,-1,$event)"
          ></span>
    </td>
    <!-- data cells -->
    <td v-for="(cell, icol) in row" 
        :style="cellStyle(irow, icol)"
        :class="cellClass(irow, icol)"
        @click="eventClick(cell, irow, icol, $event)"
        @mousedown="eventCellMousedown($event, irow, icol)"
        @mousemove="eventCellMousemove($event, irow, icol)"
        @mouseup="eventCellMouseup($event, irow, icol)"
        >

      <div :style="displayStyle(irow, icol)" >
           <div v-if="(this.getDef(-1,icol).formatter)"
              v-html="this.getDef(-1,icol).formatter(irow,icol,data[irow][icol],this.getDef(-1,icol))">
           </div>
           <div v-if="!(this.getDef(-1,icol).formatter) && (this.getDef(-1,icol).columnFormatter)"
              v-html="this.getDef(-1,icol).columnFormatter(irow,icol,data[irow][icol],this.getDef(-1,icol))">
           </div>
           <div v-if="!(this.getDef(-1,icol).formatter) && !(this.getDef(-1,icol).columnFormatter)">{{ cell }}</div>
      </div>
      <div :style="Object.assign(baseStyle(irow, icol),this.getDef(-1,icol).columnEditor.containerStyle(irow,icol,data[irow][icol],this.getDef(-1,icol)))" v-if="(this.getDef(-1,icol).columnEditor)"
          v-html="this.getDef(-1,icol).columnEditor.template(irow,icol,data[irow][icol],this.getDef(-1,icol))"></div>
      <textarea 
           ref="textarea"
           v-show="!(this.getDef(-1,icol).columnEditor)"
           @mousedown="eventMousedown(cell, irow, icol, $event)"
           @keydown="eventKeydown(cell, irow, icol, $event)"
           :style="textareaStyle(irow, icol)"
           spellcheck="false"
           :value="data[irow][icol]"
           >{{ cell }}</textarea>
    </td>
  </tr>
</table>
`
};

window.trivialSpread = trivialSpread;

