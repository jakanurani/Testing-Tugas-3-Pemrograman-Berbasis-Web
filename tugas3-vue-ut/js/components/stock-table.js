// js/components/stock-table.js
Vue.component('ba-stock-table',{
  props:['stok','upbjjList','kategoriList'],
  data(){
    return {
      filterUpbjj:'', filterKategori:'', showOnlyReorder:false, showOnlyEmpty:false,
      sortBy:'judul', sortDir: 'asc',
      // form
      form: this.emptyForm(),
      editingIndex: -1,
      showModalDelete:false,
      toDeleteIndex:null,
      // local copy for editing
      localList: JSON.parse(JSON.stringify(this.stok || [])),
      // watchers demonstration
      searchKeyword: ''
    }
  },
  created(){
    // Ensure localList initialised
    this.localList = JSON.parse(JSON.stringify(this.stok || []));
  },
  watch: {
    stok(newVal){ this.localList = JSON.parse(JSON.stringify(newVal)) },
    filterUpbjj(){ /* watcher 1: could trigger async or logging */ },
    filterKategori(){ /* watcher 2: used for side-effects if needed */ }
  },
  computed:{
    upbjjOptions(){
      // dependent options: if filterUpbjj selected, kategori options could be limited (example)
      return this.upbjjList;
    },
    kategoriOptions(){
      // Example dependent: if upbjj selected, prioritize certain kategori (simple demo)
      return this.kategoriList;
    },
    filtered(){
      let arr = this.localList.slice();

      if(this.filterUpbjj) arr = arr.filter(i => i.upbjj === this.filterUpbjj);
      if(this.filterKategori) arr = arr.filter(i => i.kategori === this.filterKategori);

      if(this.showOnlyReorder) arr = arr.filter(i => i.qty < i.safety);
      if(this.showOnlyEmpty) arr = arr.filter(i => i.qty === 0);

      // search keyword across kode/judul
      if(this.searchKeyword){
        const k = this.searchKeyword.toLowerCase();
        arr = arr.filter(i => (i.kode + ' ' + i.judul).toLowerCase().includes(k));
      }

      arr.sort((a,b)=>{
        let A = a[this.sortBy], B = b[this.sortBy];
        if(this.sortBy==='judul') { A = A.toLowerCase(); B = B.toLowerCase(); }
        if(this.sortBy==='harga'){ A = Number(A); B = Number(B); }
        if(A < B) return this.sortDir === 'asc' ? -1 : 1;
        if(A > B) return this.sortDir === 'asc' ? 1 : -1;
        return 0;
      });

      return arr;
    },
    totalItems(){ return this.filtered.length }
  },
  methods:{
    emptyForm(){ return {kode:'', judul:'', kategori:'MK Wajib', upbjj:'', lokasiRak:'', harga:0, qty:0, safety:0, catatanHTML:''} },
    resetFilter(){ this.filterUpbjj=''; this.filterKategori=''; this.showOnlyReorder=false; this.showOnlyEmpty=false; this.sortBy='judul'; this.sortDir='asc' },
    openCreate(){
      this.form = this.emptyForm();
      this.editingIndex = -1;
      this.$emit('create-stok'); // optional signal
    },
    saveForm(){
      // simple validation
      if(!this.form.kode || !this.form.judul) { alert('Kode dan Judul wajib diisi'); return; }
      if(this.editingIndex === -1){
        // create
        this.localList.unshift(JSON.parse(JSON.stringify(this.form)));
        this.$emit('update-stok', this.localList);
      } else {
        // update
        Vue.set(this.localList, this.editingIndex, JSON.parse(JSON.stringify(this.form)));
        this.$emit('update-stok', this.localList);
      }
      // reset
      this.form = this.emptyForm();
      this.editingIndex = -1;
    },
    editItem(item){
      const idx = this.localList.indexOf(item);
      if(idx === -1) return;
      this.editingIndex = idx;
      this.form = JSON.parse(JSON.stringify(item));
    },
    confirmDelete(item){
      this.toDeleteIndex = this.localList.indexOf(item);
      this.showModalDelete = true;
    },
    doDelete(){
      if(this.toDeleteIndex != null){
        this.localList.splice(this.toDeleteIndex,1);
        this.$emit('update-stok', this.localList);
      }
      this.showModalDelete = false;
      this.toDeleteIndex = null;
    },
    formatCurrency(n){ return 'Rp ' + Number(n).toLocaleString('id-ID') },
    formatQty(n){ return n + ' buah' },
    toggleSort(by){
      if(this.sortBy === by) this.sortDir = this.sortDir === 'asc' ? 'desc' : 'asc';
      else { this.sortBy = by; this.sortDir = 'asc'; }
    }
  },
  template:`
    <div>
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <h3 style="margin:0">Daftar Stok Bahan Ajar</h3>
            <div class="small">Total: {{totalItems}}</div>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            <button class="btn" @click="openCreate">+ Tambah</button>
          </div>
        </div>

        <div class="controls" style="margin-top:12px">
          <input class="input" placeholder="Cari kode / judul" v-model="searchKeyword" @keyup.enter="$event.preventDefault()">
          <select v-model="filterUpbjj" class="input">
            <option value="">Semua UT-daerah</option>
            <option v-for="u in upbjjOptions" :key="u" :value="u">{{u}}</option>
          </select>
          <select v-model="filterKategori" class="input">
            <option value="">Semua Kategori</option>
            <option v-for="k in kategoriOptions" :key="k" :value="k">{{k}}</option>
          </select>

          <label class="small"><input type="checkbox" v-model="showOnlyReorder"> Menipis (&lt; safety)</label>
          <label class="small"><input type="checkbox" v-model="showOnlyEmpty"> Kosong (=0)</label>

          <div style="margin-left:auto;display:flex;gap:6px;align-items:center">
            <button class="btn ghost" @click="resetFilter">Reset</button>
            <div class="small">Sort:</div>
            <select v-model="sortBy" class="input" style="min-width:120px">
              <option value="judul">Judul</option>
              <option value="qty">Stok</option>
              <option value="harga">Harga</option>
            </select>
            <button class="btn ghost" @click="toggleSort(sortBy)">{{sortDir==='asc'?'↑':'↓'}}</button>
          </div>
        </div>

        <table class="table" aria-describedby="Daftar stok">
          <thead>
            <tr>
              <th>Kode / Judul</th>
              <th>Kategori</th>
              <th>UT-daerah</th>
              <th>Lokasi</th>
              <th>Harga</th>
              <th>Qty</th>
              <th>Safety</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filtered" :key="item.kode">
              <td><div class="kode">{{item.kode}}</div><div class="small">{{item.judul}}</div></td>
              <td>{{item.kategori}}</td>
              <td>{{item.upbjj}}</td>
              <td>{{item.lokasiRak}}</td>
              <td class="price">{{formatCurrency(item.harga)}}</td>
              <td class="qty">{{formatQty(item.qty)}}</td>
              <td class="qty">{{formatQty(item.safety)}}</td>
              <td>
                <div class="tooltip">
                  <status-badge :qty="item.qty" :safety="item.safety"></status-badge>
                  <div class="tiptext" v-html="item.catatanHTML"></div>
                </div>
              </td>
              <td>
                <button class="btn ghost" @click="editItem(item)">Edit</button>
                <button class="btn ghost" @click="confirmDelete(item)">Hapus</button>
              </td>
            </tr>
          </tbody>
        </table>

        <div style="margin-top:12px" class="card">
          <h4 style="margin:0 0 8px">Form Tambah / Ubah</h4>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:8px">
            <input v-model="form.kode" placeholder="Kode" class="input" @keyup.enter="saveForm">
            <input v-model="form.judul" placeholder="Judul" class="input" @keyup.enter="saveForm">
            <select v-model="form.kategori" class="input">
              <option v-for="k in kategoriOptions" :key="k">{{k}}</option>
            </select>
            <select v-model="form.upbjj" class="input">
              <option v-for="u in upbjjOptions" :key="u">{{u}}</option>
            </select>
            <input v-model.number="form.harga" placeholder="Harga" class="input" type="number">
            <input v-model.number="form.qty" placeholder="Qty" class="input" type="number">
            <input v-model.number="form.safety" placeholder="Safety" class="input" type="number">
            <input v-model="form.lokasiRak" placeholder="Lokasi Rak" class="input">
            <textarea v-model="form.catatanHTML" placeholder="Catatan (HTML allowed)" class="input" style="grid-column:1/-1"></textarea>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:8px">
            <button class="btn ghost" @click="form = emptyForm()">Bersihkan</button>
            <button class="btn" @click="saveForm">Simpan (Enter)</button>
          </div>
        </div>

        <app-modal :show.sync="showModalDelete" title="Konfirmasi Hapus" @ok="doDelete">
          Apakah Anda yakin ingin menghapus data bahan ajar ini?
        </app-modal>
      </div>
    </div>
  `
});
