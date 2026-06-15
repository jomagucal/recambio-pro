import { useState, useRef, useEffect } from "react";

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const CLIENTES = [
  { id: 1, nombre: "Taller López Hermanos", tipo: "taller", telefono: "932 111 222", cif: "B12345678", descuento: 10 },
  { id: 2, nombre: "Auto Reparaciones Martínez", tipo: "taller", telefono: "934 222 333", cif: "B87654321", descuento: 15 },
  { id: 3, nombre: "Juan García (particular)", tipo: "particular", telefono: "612 345 678", cif: "", descuento: 0 },
  { id: 4, nombre: "Recambios Pepe S.L.", tipo: "recambista", telefono: "935 444 555", cif: "B11223344", descuento: 20 },
];

const STOCK_LOCAL = [
  { ref: "04E906055C", desc: "Sensor Lambda OEM VAG", marca: "VAG OEM", familia: "Motor", stock: 4, coste: 28.5, pvp: 47.9, ubicacion: "A-12-3" },
  { ref: "W71275", desc: "Filtro de aceite", marca: "Mann", familia: "Filtros", stock: 18, coste: 4.2, pvp: 9.9, ubicacion: "B-02-1" },
  { ref: "0258006028", desc: "Sonda Lambda 4 hilos", marca: "Bosch", familia: "Motor", stock: 6, coste: 31.2, pvp: 52.4, ubicacion: "A-13-1" },
  { ref: "0986424765", desc: "Pastillas freno delanteras", marca: "Bosch", familia: "Frenos", stock: 3, coste: 18.9, pvp: 34.2, ubicacion: "C-05-2" },
  { ref: "DF4765", desc: "Disco de freno ventilado", marca: "Ferodo", familia: "Frenos", stock: 8, coste: 22.1, pvp: 41.5, ubicacion: "C-06-1" },
  { ref: "C2S2108", desc: "Correa de distribución kit", marca: "Gates", familia: "Distribución", stock: 2, coste: 45.0, pvp: 82.0, ubicacion: "D-01-4" },
  { ref: "AH0369", desc: "Amortiguador trasero", marca: "Monroe", familia: "Suspensión", stock: 0, coste: 38.5, pvp: 69.9, ubicacion: "" },
  { ref: "C36173", desc: "Bujías encendido (set 4)", marca: "NGK", familia: "Motor", stock: 12, coste: 9.8, pvp: 19.9, ubicacion: "A-05-2" },
];

const PEDIDOS_PROVEEDOR = [
  { id: "PED-2406", proveedor: "ADAG", refs: 8, estado: "transit", fecha: "14 jun", entrega: "Hoy 14:00" },
  { id: "PED-2405", proveedor: "TecCom Bosch", refs: 3, estado: "pending", fecha: "14 jun", entrega: "15 jun" },
  { id: "PED-2404", proveedor: "Cepsa Lubricantes", refs: 18, estado: "arrived", fecha: "13 jun", entrega: "Recibido" },
  { id: "PED-2403", proveedor: "ADAG Frenos", refs: 11, estado: "invoiced", fecha: "12 jun", entrega: "Facturado" },
];

const ALBARANES = [
  { id: "ALB-0891", cliente: "Taller López Hermanos", fecha: "14 jun", total: 147.3, estado: "pendiente" },
  { id: "ALB-0890", cliente: "Auto Reparaciones Martínez", fecha: "13 jun", total: 234.8, estado: "facturado" },
  { id: "ALB-0889", cliente: "Juan García (particular)", fecha: "13 jun", total: 52.4, estado: "cobrado" },
  { id: "ALB-0888", cliente: "Recambios Pepe S.L.", fecha: "12 jun", total: 890.2, estado: "facturado" },
];

// ─── STYLES ───────────────────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap');
  *{margin:0;padding:0;box-sizing:border-box;}
  body{background:#0D0F14;color:#F0F4FF;font-family:'Inter',sans-serif;font-size:14px;overflow:hidden;}
  ::-webkit-scrollbar{width:4px;height:4px;}
  ::-webkit-scrollbar-thumb{background:#252D3D;border-radius:2px;}
`;

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const fmt = (n) => n.toFixed(2).replace(".", ",") + "€";
const estadoColor = { transit:"#60A5FA", pending:"#F59E0B", arrived:"#10B981", invoiced:"#A78BFA" };
const estadoLabel = { transit:"En tránsito", pending:"Pendiente", arrived:"Recibido", invoiced:"Facturado" };
const albColor = { pendiente:"#F59E0B", facturado:"#60A5FA", cobrado:"#10B981" };

// ─── SUB-COMPONENTS ───────────────────────────────────────────────────────────

function KpiBar() {
  const kpis = [
    { label:"Ventas hoy", val:"4.820€", sub:"↑ 12% vs ayer", subColor:"#10B981", accent:"#10B981" },
    { label:"Pedidos pdte.", val:"23", sub:"↑ 3 nuevos", subColor:"#F59E0B", accent:"#F59E0B" },
    { label:"Rotura stock", val:"8 refs", sub:"Revisar hoy", subColor:"#EF4444", accent:"#EF4444" },
    { label:"Presupuestos", val:"14", sub:"€ 3.240 pdte.", subColor:"#60A5FA", accent:"#2563EB" },
  ];
  return (
    <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10}}>
      {kpis.map(k => (
        <div key={k.label} style={{background:"#1C2130",border:"1px solid #252D3D",borderRadius:10,padding:"14px 16px",borderTop:`3px solid ${k.accent}`}}>
          <div style={{fontSize:10,fontWeight:700,color:"#7A8AA0",textTransform:"uppercase",letterSpacing:"0.6px"}}>{k.label}</div>
          <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:22,fontWeight:800,margin:"6px 0 4px"}}>{k.val}</div>
          <div style={{fontSize:11,color:k.subColor}}>{k.sub}</div>
        </div>
      ))}
    </div>
  );
}

function ProveedoresBar() {
  const provs = [
    { name:"TecCom / TecDoc", sub:"Catálogo universal", on:true, color:"#2563EB", icon:"🌐" },
    { name:"ADAG / Cepsa", sub:"Pedido electrónico", on:true, color:"#10B981", icon:"🔧" },
    { name:"Autodoc Pro", sub:"Sin configurar", on:false, color:"#6B7280", icon:"🚀" },
  ];
  return (
    <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10}}>
      {provs.map(p => (
        <div key={p.name} style={{background:"#1C2130",border:`1px solid ${p.on?"#10B98140":"#252D3D"}`,borderRadius:10,padding:"12px 14px",display:"flex",alignItems:"center",gap:10,cursor:"pointer"}}>
          <div style={{width:34,height:34,borderRadius:8,background:p.on?`${p.color}20`:"#252D3D",display:"flex",alignItems:"center",justifyContent:"center",fontSize:16}}>{p.icon}</div>
          <div style={{flex:1}}>
            <div style={{fontSize:12,fontWeight:700}}>{p.name}</div>
            <div style={{fontSize:10,color:"#7A8AA0",marginTop:2}}>{p.sub}</div>
          </div>
          <div style={{fontSize:10,fontWeight:700,color:p.on?"#10B981":"#7A8AA0"}}>{p.on?"● Online":"○ Config"}</div>
        </div>
      ))}
    </div>
  );
}

function BusquedaPanel({ carrito, setCarrito }) {
  const [query, setQuery] = useState("");
  const [tipo, setTipo] = useState("ref");
  const [resultados, setResultados] = useState([]);
  const [buscando, setBuscando] = useState(false);
  const [buscadoCon, setBuscadoCon] = useState("");
  const [vehiculo, setVehiculo] = useState(null);
  const [aiRespuesta, setAiRespuesta] = useState("");
  const inputRef = useRef();

  const buscar = async () => {
    if (!query.trim()) return;
    setBuscando(true);
    setAiRespuesta("");
    setBuscadoCon(query);

    // Simular delay red
    await new Promise(r => setTimeout(r, 400));

    // Filtrar stock local
    const q = query.toLowerCase();
    const local = STOCK_LOCAL.filter(r =>
      r.ref.toLowerCase().includes(q) ||
      r.desc.toLowerCase().includes(q) ||
      r.marca.toLowerCase().includes(q) ||
      r.familia.toLowerCase().includes(q)
    );

    // Resultados TecCom simulados si no hay match exacto
    const teccom = local.length === 0 ? [
      { ref: query.toUpperCase(), desc: "Referencia TecCom (simulado)", marca: "Bosch", familia: "Motor", stock: 5, coste: 22.0, pvp: 39.9, fuente: "tecdoc" },
      { ref: query.toUpperCase() + "-E", desc: "Equivalencia OEM NGK", marca: "NGK", familia: "Motor", stock: 8, coste: 18.0, pvp: 32.5, fuente: "tecdoc" },
    ] : [];

    setResultados([
      ...local.map(r => ({ ...r, fuente: "local" })),
      ...teccom,
    ]);

    // Si es matrícula, simular vehículo
    if (tipo === "matricula" || /^\d{4}[A-Z]{3}$/.test(query.toUpperCase())) {
      setVehiculo({ matricula: query.toUpperCase(), modelo: "VW Golf VII 1.4 TSI", año: 2015, motor: "CZC / 125cv", vin: "WVWZZZ1KZ..." });
    }

    // Llamada real a Claude para descripción inteligente
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-6",
          max_tokens: 1000,
          system: "Eres un experto en recambios de automoción. Responde SOLO en español. Dado una referencia o término de búsqueda, da en 2-3 frases: qué es la pieza, para qué sirve, y en qué vehículos suele aplicar. Sé técnico pero claro. Sin listas, solo texto.",
          messages: [{ role: "user", content: `Búsqueda: "${query}" (tipo: ${tipo}). Explica brevemente qué es esta pieza o referencia.` }]
        })
      });
      const data = await res.json();
      const txt = data.content?.map(c => c.text || "").join("") || "";
      setAiRespuesta(txt);
    } catch(e) { /* silencioso */ }

    setBuscando(false);
  };

  const addCarrito = (item) => {
    setCarrito(prev => {
      const existe = prev.find(c => c.ref === item.ref);
      if (existe) return prev.map(c => c.ref === item.ref ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...item, qty: 1 }];
    });
  };

  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      {/* Search box */}
      <div style={{background:"#1C2130",border:"1px solid #252D3D",borderRadius:10,overflow:"hidden"}}>
        <div style={{display:"flex",alignItems:"center",borderBottom:"1px solid #252D3D"}}>
          <select
            value={tipo}
            onChange={e => setTipo(e.target.value)}
            style={{background:"#252D3D",color:"#7A8AA0",border:"none",padding:"0 12px",height:44,fontSize:12,fontFamily:"inherit",cursor:"pointer",outline:"none"}}
          >
            <option value="ref">Ref. / OEM</option>
            <option value="desc">Descripción</option>
            <option value="matricula">Matrícula</option>
            <option value="vin">VIN</option>
          </select>
          <input
            ref={inputRef}
            value={query}
            onChange={e => setQuery(e.target.value)}
            onKeyDown={e => e.key === "Enter" && buscar()}
            placeholder={tipo === "matricula" ? "Ej: 1234ABC" : tipo === "vin" ? "Ej: WVWZZZ1KZ..." : "Ej: 04E906055C, sensor lambda, filtro aceite..."}
            style={{flex:1,background:"transparent",border:"none",color:"#F0F4FF",padding:"0 14px",height:44,fontSize:13,fontFamily:"inherit",outline:"none"}}
          />
          <button
            onClick={buscar}
            style={{background:buscando?"#1d4ed8":"#2563EB",color:"#fff",border:"none",padding:"0 20px",height:44,fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit",minWidth:90}}
          >
            {buscando ? "Buscando…" : "BUSCAR"}
          </button>
        </div>
        {aiRespuesta && (
          <div style={{padding:"10px 14px",fontSize:12,color:"#94A3B8",borderTop:"1px solid #252D3D",background:"#161A22",lineHeight:1.6}}>
            <span style={{color:"#E8A020",fontWeight:700,marginRight:6}}>✦ IA</span>{aiRespuesta}
          </div>
        )}
      </div>

      {/* Vehículo */}
      {vehiculo && (
        <div style={{background:"rgba(37,99,235,0.1)",border:"1px solid rgba(37,99,235,0.3)",borderRadius:10,padding:"12px 14px",display:"flex",alignItems:"center",gap:12}}>
          <div style={{fontSize:24}}>🚗</div>
          <div style={{flex:1}}>
            <div style={{fontWeight:700,fontSize:13}}>{vehiculo.modelo}</div>
            <div style={{fontSize:11,color:"#7A8AA0",marginTop:2}}>{vehiculo.matricula} · {vehiculo.año} · Motor: {vehiculo.motor} · VIN: {vehiculo.vin}</div>
          </div>
          <button style={{background:"transparent",border:"1px solid #2563EB",color:"#60A5FA",borderRadius:6,padding:"4px 10px",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
            Ver historial
          </button>
        </div>
      )}

      {/* Resultados */}
      {resultados.length > 0 && (
        <div style={{background:"#1C2130",border:"1px solid #252D3D",borderRadius:10,overflow:"hidden"}}>
          <div style={{padding:"10px 14px",borderBottom:"1px solid #252D3D",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
            <div>
              <span style={{fontWeight:700,fontSize:13}}>Resultados para "{buscadoCon}"</span>
              <span style={{color:"#7A8AA0",fontSize:11,marginLeft:8}}>{resultados.length} referencias</span>
            </div>
            <button style={{background:"transparent",border:"1px solid #252D3D",color:"#7A8AA0",borderRadius:6,padding:"4px 10px",fontSize:11,cursor:"pointer",fontFamily:"inherit"}}>
              Ver equivalencias OEM
            </button>
          </div>
          <table style={{width:"100%",borderCollapse:"collapse"}}>
            <thead>
              <tr style={{background:"#161A22"}}>
                {["Referencia","Descripción","Marca","Fuente","Stock","Ubicación","PVP","Coste",""].map(h => (
                  <th key={h} style={{padding:"8px 12px",textAlign:"left",fontSize:10,fontWeight:700,color:"#7A8AA0",letterSpacing:"0.6px",textTransform:"uppercase",borderBottom:"1px solid #252D3D"}}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {resultados.map((r, i) => {
                const enCarrito = carrito.some(c => c.ref === r.ref);
                return (
                  <tr key={i} style={{borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
                    <td style={{padding:"9px 12px"}}><span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"#E8A020"}}>{r.ref}</span></td>
                    <td style={{padding:"9px 12px",fontSize:12}}>{r.desc}</td>
                    <td style={{padding:"9px 12px"}}><span style={{background:"#252D3D",borderRadius:4,padding:"2px 7px",fontSize:10,fontWeight:600}}>{r.marca}</span></td>
                    <td style={{padding:"9px 12px"}}>
                      {r.fuente === "local"
                        ? <span style={{background:"rgba(16,185,129,0.15)",color:"#34D399",borderRadius:4,padding:"2px 8px",fontSize:10,fontWeight:700}}>📦 Stock</span>
                        : <span style={{background:"rgba(37,99,235,0.15)",color:"#60A5FA",borderRadius:4,padding:"2px 8px",fontSize:10,fontWeight:700}}>🌐 TecCom</span>}
                    </td>
                    <td style={{padding:"9px 12px"}}>
                      <div style={{display:"flex",alignItems:"center",gap:6}}>
                        <div style={{width:7,height:7,borderRadius:"50%",background:r.stock>3?"#10B981":r.stock>0?"#F59E0B":"#EF4444"}}/>
                        <span style={{fontSize:12}}>{r.stock > 0 ? `${r.stock} ud.` : "Solicitar"}</span>
                      </div>
                    </td>
                    <td style={{padding:"9px 12px",fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"#7A8AA0"}}>{r.ubicacion || "—"}</td>
                    <td style={{padding:"9px 12px",fontFamily:"'JetBrains Mono',monospace",fontSize:12,fontWeight:700}}>{fmt(r.pvp)}</td>
                    <td style={{padding:"9px 12px",fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"#7A8AA0"}}>{fmt(r.coste)}</td>
                    <td style={{padding:"9px 12px"}}>
                      <button
                        onClick={() => addCarrito(r)}
                        style={{background:enCarrito?"#16a34a":"#2563EB",color:"#fff",border:"none",borderRadius:6,padding:"5px 10px",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit",whiteSpace:"nowrap"}}
                      >
                        {enCarrito ? "✓ Añadido" : "+ Añadir"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {resultados.length === 0 && !buscando && buscadoCon && (
        <div style={{background:"#1C2130",border:"1px solid #252D3D",borderRadius:10,padding:"40px",textAlign:"center",color:"#7A8AA0"}}>
          <div style={{fontSize:32,marginBottom:10}}>🔍</div>
          <div style={{fontWeight:600}}>Sin resultados para "{buscadoCon}"</div>
          <div style={{fontSize:12,marginTop:6}}>Prueba con otra referencia, descripción o matrícula</div>
        </div>
      )}

      {!buscadoCon && (
        <div style={{background:"#1C2130",border:"1px solid #252D3D",borderRadius:10,padding:"32px",textAlign:"center",color:"#7A8AA0"}}>
          <div style={{fontSize:28,marginBottom:8}}>🔎</div>
          <div style={{fontWeight:600,fontSize:13}}>Busca por referencia OEM, descripción, matrícula o VIN</div>
          <div style={{fontSize:11,marginTop:6}}>Conectado con stock propio + TecCom + ADAG en tiempo real</div>
        </div>
      )}
    </div>
  );
}

function CarritoPanel({ carrito, setCarrito, clientes }) {
  const [clienteId, setClienteId] = useState("");
  const [nota, setNota] = useState("");
  const [albaran, setAlbaran] = useState(null);

  const cliente = clientes.find(c => c.id === parseInt(clienteId));
  const descuento = cliente?.descuento || 0;

  const updateQty = (ref, qty) => {
    if (qty < 1) return;
    setCarrito(prev => prev.map(c => c.ref === ref ? { ...c, qty } : c));
  };
  const remove = (ref) => setCarrito(prev => prev.filter(c => c.ref !== ref));

  const subtotal = carrito.reduce((s, c) => s + c.pvp * c.qty, 0);
  const descuentoAmt = subtotal * descuento / 100;
  const total = subtotal - descuentoAmt;

  const confirmar = () => {
    if (!clienteId) return alert("Selecciona un cliente");
    const num = "ALB-" + (Math.floor(Math.random() * 900) + 100);
    setAlbaran({ num, cliente: cliente.nombre, lineas: [...carrito], total, descuento, fecha: new Date().toLocaleDateString("es-ES") });
  };

  if (albaran) {
    return (
      <div style={{background:"#1C2130",border:"1px solid #10B981",borderRadius:12,overflow:"hidden"}}>
        <div style={{padding:"14px 16px",background:"rgba(16,185,129,0.12)",borderBottom:"1px solid #10B98130",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <div style={{fontWeight:700,color:"#34D399"}}>✓ Albarán generado</div>
          <button onClick={() => { setAlbaran(null); setCarrito([]); setClienteId(""); }} style={{background:"transparent",border:"1px solid #10B981",color:"#34D399",borderRadius:6,padding:"4px 10px",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Nuevo</button>
        </div>
        <div style={{padding:16,fontFamily:"'JetBrains Mono',monospace",fontSize:11,lineHeight:1.8,color:"#94A3B8"}}>
          <div style={{fontWeight:700,fontSize:14,color:"#F0F4FF",marginBottom:8}}>{albaran.num}</div>
          <div>Cliente: <span style={{color:"#F0F4FF"}}>{albaran.cliente}</span></div>
          <div>Fecha: <span style={{color:"#F0F4FF"}}>{albaran.fecha}</span></div>
          <div style={{borderTop:"1px solid #252D3D",margin:"10px 0"}}/>
          {albaran.lineas.map(l => (
            <div key={l.ref} style={{display:"flex",justifyContent:"space-between"}}>
              <span>{l.qty}x {l.ref}</span>
              <span style={{color:"#F0F4FF"}}>{fmt(l.pvp * l.qty)}</span>
            </div>
          ))}
          {albaran.descuento > 0 && (
            <div style={{display:"flex",justifyContent:"space-between",color:"#F59E0B"}}>
              <span>Dto. {albaran.descuento}%</span>
              <span>-{fmt(subtotal * albaran.descuento / 100)}</span>
            </div>
          )}
          <div style={{borderTop:"1px solid #252D3D",margin:"10px 0"}}/>
          <div style={{display:"flex",justifyContent:"space-between",fontWeight:700,fontSize:14,color:"#F0F4FF"}}>
            <span>TOTAL</span><span>{fmt(albaran.total)}</span>
          </div>
        </div>
        <div style={{padding:"10px 16px",display:"flex",gap:8}}>
          <button style={{flex:1,background:"#2563EB",color:"#fff",border:"none",borderRadius:7,padding:"9px",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>📄 Imprimir</button>
          <button style={{flex:1,background:"#252D3D",color:"#F0F4FF",border:"none",borderRadius:7,padding:"9px",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>📧 Email</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{background:"#1C2130",border:"1px solid #2563EB50",borderRadius:12,overflow:"hidden"}}>
      <div style={{padding:"12px 14px",background:"rgba(37,99,235,0.1)",borderBottom:"1px solid #2563EB30",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{fontWeight:700,color:"#60A5FA",fontSize:13}}>🛒 Carrito</div>
        <div style={{fontSize:11,color:"#60A5FA"}}>{carrito.length} artículos</div>
      </div>

      {/* Cliente */}
      <div style={{padding:"10px 14px",borderBottom:"1px solid #252D3D"}}>
        <div style={{fontSize:10,fontWeight:700,color:"#7A8AA0",textTransform:"uppercase",letterSpacing:"0.5px",marginBottom:6}}>Cliente</div>
        <select
          value={clienteId}
          onChange={e => setClienteId(e.target.value)}
          style={{width:"100%",background:"#161A22",border:"1px solid #252D3D",color:clienteId?"#F0F4FF":"#7A8AA0",borderRadius:7,padding:"7px 10px",fontSize:12,fontFamily:"inherit",outline:"none"}}
        >
          <option value="">Seleccionar cliente…</option>
          {clientes.map(c => <option key={c.id} value={c.id}>{c.nombre}{c.descuento ? ` (${c.descuento}% dto.)` : ""}</option>)}
        </select>
      </div>

      {/* Líneas */}
      <div style={{maxHeight:220,overflowY:"auto"}}>
        {carrito.length === 0 ? (
          <div style={{padding:"24px",textAlign:"center",color:"#7A8AA0",fontSize:12}}>Añade artículos desde la búsqueda</div>
        ) : carrito.map(c => (
          <div key={c.ref} style={{display:"flex",alignItems:"center",gap:8,padding:"9px 14px",borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
            <input
              type="number" min="1" value={c.qty}
              onChange={e => updateQty(c.ref, parseInt(e.target.value) || 1)}
              style={{width:40,background:"#161A22",border:"1px solid #252D3D",color:"#F0F4FF",borderRadius:5,padding:"3px 6px",fontSize:12,fontFamily:"'JetBrains Mono',monospace",textAlign:"center",outline:"none"}}
            />
            <div style={{flex:1}}>
              <div style={{fontSize:12,fontWeight:600}}>{c.desc}</div>
              <div style={{fontSize:10,color:"#7A8AA0",fontFamily:"'JetBrains Mono',monospace"}}>{c.ref}</div>
            </div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,fontWeight:700}}>{fmt(c.pvp * c.qty)}</div>
            <span onClick={() => remove(c.ref)} style={{color:"#EF4444",cursor:"pointer",fontSize:14,opacity:0.7,paddingLeft:4}}>✕</span>
          </div>
        ))}
      </div>

      {/* Nota */}
      {carrito.length > 0 && (
        <div style={{padding:"8px 14px",borderTop:"1px solid #252D3D"}}>
          <input
            value={nota} onChange={e => setNota(e.target.value)}
            placeholder="Nota interna (opcional)…"
            style={{width:"100%",background:"#161A22",border:"1px solid #252D3D",color:"#F0F4FF",borderRadius:6,padding:"6px 10px",fontSize:11,fontFamily:"inherit",outline:"none"}}
          />
        </div>
      )}

      {/* Totales */}
      {carrito.length > 0 && (
        <div style={{padding:"12px 14px",background:"#161A22",borderTop:"1px solid #252D3D"}}>
          {descuento > 0 && (
            <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"#7A8AA0",marginBottom:4}}>
              <span>Subtotal</span><span style={{fontFamily:"'JetBrains Mono',monospace"}}>{fmt(subtotal)}</span>
            </div>
          )}
          {descuento > 0 && (
            <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"#F59E0B",marginBottom:4}}>
              <span>Dto. {descuento}%</span><span style={{fontFamily:"'JetBrains Mono',monospace"}}>-{fmt(descuentoAmt)}</span>
            </div>
          )}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:12}}>
            <div style={{fontSize:11,color:"#7A8AA0",textTransform:"uppercase",letterSpacing:"0.5px"}}>Total neto</div>
            <div style={{fontFamily:"'JetBrains Mono',monospace",fontSize:20,fontWeight:800}}>{fmt(total)}</div>
          </div>
          <button onClick={confirmar} style={{width:"100%",background:"#E8A020",color:"#000",border:"none",borderRadius:8,padding:"11px",fontSize:13,fontWeight:800,cursor:"pointer",fontFamily:"inherit"}}>
            Generar albarán →
          </button>
        </div>
      )}
    </div>
  );
}

function PedidosPanel() {
  return (
    <div style={{background:"#1C2130",border:"1px solid #252D3D",borderRadius:12,overflow:"hidden"}}>
      <div style={{padding:"12px 16px",borderBottom:"1px solid #252D3D",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{fontWeight:700,fontSize:13}}>Pedidos a proveedor</div>
        <button style={{background:"#2563EB",color:"#fff",border:"none",borderRadius:6,padding:"5px 12px",fontSize:11,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>+ Nuevo pedido</button>
      </div>
      {PEDIDOS_PROVEEDOR.map(p => (
        <div key={p.id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 16px",borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
          <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"#2563EB",minWidth:80}}>{p.id}</span>
          <div style={{flex:1}}>
            <div style={{fontSize:12,fontWeight:600}}>{p.proveedor} · {p.refs} refs</div>
            <div style={{fontSize:10,color:"#7A8AA0",marginTop:2}}>{p.fecha} · {p.entrega}</div>
          </div>
          <span style={{padding:"3px 9px",borderRadius:20,fontSize:10,fontWeight:700,background:`${estadoColor[p.estado]}20`,color:estadoColor[p.estado]}}>
            {estadoLabel[p.estado]}
          </span>
        </div>
      ))}
    </div>
  );
}

function AlbaranesPanel() {
  return (
    <div style={{background:"#1C2130",border:"1px solid #252D3D",borderRadius:12,overflow:"hidden"}}>
      <div style={{padding:"12px 16px",borderBottom:"1px solid #252D3D",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
        <div style={{fontWeight:700,fontSize:13}}>Últimos albaranes</div>
        <span style={{fontSize:11,color:"#7A8AA0"}}>{ALBARANES.length} registros</span>
      </div>
      {ALBARANES.map(a => (
        <div key={a.id} style={{display:"flex",alignItems:"center",gap:10,padding:"10px 16px",borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
          <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"#E8A020",minWidth:84}}>{a.id}</span>
          <div style={{flex:1}}>
            <div style={{fontSize:12,fontWeight:600}}>{a.cliente}</div>
            <div style={{fontSize:10,color:"#7A8AA0",marginTop:2}}>{a.fecha}</div>
          </div>
          <span style={{fontFamily:"'JetBrains Mono',monospace",fontSize:12,fontWeight:700,marginRight:8}}>{fmt(a.total)}</span>
          <span style={{padding:"3px 9px",borderRadius:20,fontSize:10,fontWeight:700,background:`${albColor[a.estado]}20`,color:albColor[a.estado]}}>
            {a.estado}
          </span>
        </div>
      ))}
    </div>
  );
}

function StockPanel() {
  const [filtro, setFiltro] = useState("");
  const items = STOCK_LOCAL.filter(r =>
    !filtro || r.ref.toLowerCase().includes(filtro.toLowerCase()) || r.desc.toLowerCase().includes(filtro.toLowerCase()) || r.familia.toLowerCase().includes(filtro.toLowerCase())
  );
  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <input
        value={filtro} onChange={e => setFiltro(e.target.value)}
        placeholder="Filtrar stock por ref, descripción o familia…"
        style={{background:"#1C2130",border:"1px solid #252D3D",color:"#F0F4FF",borderRadius:8,padding:"10px 14px",fontSize:13,fontFamily:"inherit",outline:"none"}}
      />
      <div style={{background:"#1C2130",border:"1px solid #252D3D",borderRadius:12,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead>
            <tr style={{background:"#161A22"}}>
              {["Referencia","Descripción","Familia","Marca","Stock","Ubicación","Coste","PVP","Margen"].map(h => (
                <th key={h} style={{padding:"9px 12px",textAlign:"left",fontSize:10,fontWeight:700,color:"#7A8AA0",letterSpacing:"0.6px",textTransform:"uppercase",borderBottom:"1px solid #252D3D"}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map(r => {
              const margen = ((r.pvp - r.coste) / r.pvp * 100).toFixed(0);
              return (
                <tr key={r.ref} style={{borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
                  <td style={{padding:"9px 12px",fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"#E8A020"}}>{r.ref}</td>
                  <td style={{padding:"9px 12px",fontSize:12}}>{r.desc}</td>
                  <td style={{padding:"9px 12px"}}><span style={{background:"#252D3D",borderRadius:4,padding:"2px 7px",fontSize:10}}>{r.familia}</span></td>
                  <td style={{padding:"9px 12px",fontSize:12,color:"#94A3B8"}}>{r.marca}</td>
                  <td style={{padding:"9px 12px"}}>
                    <div style={{display:"flex",alignItems:"center",gap:6}}>
                      <div style={{width:7,height:7,borderRadius:"50%",background:r.stock>3?"#10B981":r.stock>0?"#F59E0B":"#EF4444"}}/>
                      <span style={{fontSize:12,fontWeight:600}}>{r.stock}</span>
                    </div>
                  </td>
                  <td style={{padding:"9px 12px",fontFamily:"'JetBrains Mono',monospace",fontSize:11,color:"#7A8AA0"}}>{r.ubicacion || "—"}</td>
                  <td style={{padding:"9px 12px",fontFamily:"'JetBrains Mono',monospace",fontSize:12}}>{fmt(r.coste)}</td>
                  <td style={{padding:"9px 12px",fontFamily:"'JetBrains Mono',monospace",fontSize:12,fontWeight:700}}>{fmt(r.pvp)}</td>
                  <td style={{padding:"9px 12px"}}>
                    <span style={{background:parseInt(margen)>35?"rgba(16,185,129,0.15)":"rgba(245,158,11,0.15)",color:parseInt(margen)>35?"#34D399":"#F59E0B",borderRadius:4,padding:"2px 7px",fontSize:11,fontWeight:700}}>
                      {margen}%
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ClientesPanel() {
  return (
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      <div style={{display:"flex",justifyContent:"flex-end"}}>
        <button style={{background:"#2563EB",color:"#fff",border:"none",borderRadius:7,padding:"8px 16px",fontSize:12,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>+ Nuevo cliente</button>
      </div>
      <div style={{background:"#1C2130",border:"1px solid #252D3D",borderRadius:12,overflow:"hidden"}}>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead>
            <tr style={{background:"#161A22"}}>
              {["Cliente","Tipo","Teléfono","CIF","Dto.","Historial"].map(h => (
                <th key={h} style={{padding:"9px 14px",textAlign:"left",fontSize:10,fontWeight:700,color:"#7A8AA0",letterSpacing:"0.6px",textTransform:"uppercase",borderBottom:"1px solid #252D3D"}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CLIENTES.map(c => (
              <tr key={c.id} style={{borderBottom:"1px solid rgba(255,255,255,0.04)"}}>
                <td style={{padding:"10px 14px",fontWeight:600,fontSize:13}}>{c.nombre}</td>
                <td style={{padding:"10px 14px"}}>
                  <span style={{background:c.tipo==="taller"?"rgba(37,99,235,0.15)":c.tipo==="recambista"?"rgba(232,160,32,0.15)":"rgba(107,114,128,0.15)",color:c.tipo==="taller"?"#60A5FA":c.tipo==="recambista"?"#E8A020":"#9CA3AF",borderRadius:4,padding:"2px 8px",fontSize:10,fontWeight:700}}>
                    {c.tipo}
                  </span>
                </td>
                <td style={{padding:"10px 14px",fontSize:12,color:"#94A3B8",fontFamily:"'JetBrains Mono',monospace"}}>{c.telefono}</td>
                <td style={{padding:"10px 14px",fontSize:11,color:"#7A8AA0",fontFamily:"'JetBrains Mono',monospace"}}>{c.cif || "—"}</td>
                <td style={{padding:"10px 14px",fontWeight:700,color:c.descuento>0?"#10B981":"#7A8AA0",fontFamily:"'JetBrains Mono',monospace"}}>{c.descuento > 0 ? `${c.descuento}%` : "—"}</td>
                <td style={{padding:"10px 14px"}}>
                  <button style={{background:"transparent",border:"1px solid #252D3D",color:"#7A8AA0",borderRadius:6,padding:"4px 10px",fontSize:11,cursor:"pointer",fontFamily:"inherit"}}>Ver historial</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [seccion, setSeccion] = useState("busqueda");
  const [carrito, setCarrito] = useState([]);

  const navItems = [
    { id:"busqueda", icon:"🔍", label:"Búsqueda / Ventas" },
    { id:"stock", icon:"🏬", label:"Stock" },
    { id:"pedidos", icon:"📦", label:"Pedidos", badge: 7 },
    { id:"albaranes", icon:"🧾", label:"Albaranes" },
    { id:"clientes", icon:"👥", label:"Clientes" },
  ];

  return (
    <>
      <style>{css}</style>
      <div style={{display:"grid",gridTemplateColumns:"210px 1fr",gridTemplateRows:"52px 1fr",height:"100vh"}}>

        {/* TOPBAR */}
        <div style={{gridColumn:"1/-1",background:"#161A22",borderBottom:"1px solid #252D3D",display:"flex",alignItems:"center",padding:"0 18px",gap:14}}>
          <div style={{fontWeight:800,fontSize:15,letterSpacing:"-0.5px",color:"#E8A020",display:"flex",alignItems:"center",gap:8}}>
            <div style={{width:26,height:26,background:"#E8A020",borderRadius:6,display:"flex",alignItems:"center",justifyContent:"center",color:"#000",fontWeight:900,fontSize:13}}>R</div>
            RecambioPRO <span style={{color:"#F0F4FF",fontWeight:300,marginLeft:2}}>/ MVP v0.1</span>
          </div>
          <div style={{flex:1}}/>
          {carrito.length > 0 && (
            <div onClick={() => setSeccion("busqueda")} style={{background:"rgba(37,99,235,0.15)",border:"1px solid #2563EB50",borderRadius:8,padding:"5px 12px",fontSize:12,color:"#60A5FA",cursor:"pointer",fontWeight:700}}>
              🛒 {carrito.length} en carrito
            </div>
          )}
          <div style={{width:30,height:30,borderRadius:"50%",background:"linear-gradient(135deg,#2563EB,#7C3AED)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700}}>MA</div>
        </div>

        {/* SIDEBAR */}
        <nav style={{background:"#161A22",borderRight:"1px solid #252D3D",padding:"14px 0",display:"flex",flexDirection:"column",gap:2,overflowY:"auto"}}>
          <div style={{padding:"6px 14px 10px",fontSize:10,fontWeight:700,color:"#3A4558",textTransform:"uppercase",letterSpacing:"1px"}}>Principal</div>
          {navItems.map(n => (
            <div key={n.id} onClick={() => setSeccion(n.id)} style={{display:"flex",alignItems:"center",gap:9,padding:"9px 14px",cursor:"pointer",borderLeft:`3px solid ${seccion===n.id?"#2563EB":"transparent"}`,background:seccion===n.id?"rgba(37,99,235,0.1)":"transparent",color:seccion===n.id?"#F0F4FF":"#7A8AA0",fontSize:13,fontWeight:seccion===n.id?600:400,transition:"all 0.1s"}}>
              <span style={{fontSize:15}}>{n.icon}</span>
              <span style={{flex:1}}>{n.label}</span>
              {n.badge && <span style={{background:"#EF4444",color:"#fff",borderRadius:10,padding:"1px 6px",fontSize:10,fontWeight:700}}>{n.badge}</span>}
            </div>
          ))}
          <div style={{padding:"14px 14px 6px",fontSize:10,fontWeight:700,color:"#3A4558",textTransform:"uppercase",letterSpacing:"1px",marginTop:8}}>Conexiones</div>
          {[{icon:"🌐",label:"TecCom",on:true},{icon:"🔧",label:"ADAG",on:true},{icon:"🚀",label:"Autodoc",on:false}].map(p => (
            <div key={p.label} style={{display:"flex",alignItems:"center",gap:9,padding:"8px 14px",color:"#7A8AA0",fontSize:12}}>
              <span>{p.icon}</span><span style={{flex:1}}>{p.label}</span>
              <span style={{fontSize:9,fontWeight:700,color:p.on?"#10B981":"#3A4558"}}>{p.on?"●":"○"}</span>
            </div>
          ))}
        </nav>

        {/* MAIN */}
        <main style={{overflowY:"auto",padding:18,display:"flex",flexDirection:"column",gap:16,background:"#0D0F14"}}>
          <KpiBar />
          <ProveedoresBar />

          {seccion === "busqueda" && (
            <div style={{display:"grid",gridTemplateColumns:"1fr 320px",gap:16,alignItems:"start"}}>
              <BusquedaPanel carrito={carrito} setCarrito={setCarrito} />
              <div style={{display:"flex",flexDirection:"column",gap:14}}>
                <CarritoPanel carrito={carrito} setCarrito={setCarrito} clientes={CLIENTES} />
                <PedidosPanel />
              </div>
            </div>
          )}

          {seccion === "stock" && <StockPanel />}
          {seccion === "pedidos" && <PedidosPanel />}
          {seccion === "albaranes" && <AlbaranesPanel />}
          {seccion === "clientes" && <ClientesPanel />}
        </main>
      </div>
    </>
  );
}
