// Redrawn screens of official sites, built from what the sites themselves show (checked 2026-11-28).
// Text is kept as on the site; logos and the coat of arms are left out. Ids are cursor targets for the scripts.

const ICP_TOP = '<div class="top">Sede electrónica <small>Administraciones Públicas</small></div>';
const drop = items => `<div class="drop">${items.map(x => `<div>${x}</div>`).join('')}</div>`;

export const SCENES = {
  icp_index: {
    url: 'https://icp.administracionelectronica.gob.es/icpplus/index.html',
    html: () => `<div class="icp">${ICP_TOP}<div class="box">
      <h2>CITA PREVIA EXTRANJERÍA</h2>
      <div class="lbl">Provincias disponibles</div>
      <span class="sel" id="prov"><span class="v">Selecciona Provincia ...</span>${drop(['A Coruña', 'Albacete', 'Alicante', 'Almería', 'Asturias', 'Badajoz', 'Barcelona', 'Burgos', 'Cáceres', 'Cádiz', 'Córdoba', 'Granada'])}</span>
      <div class="btns"><span class="btn" id="acc">Aceptar</span><span class="btn">Volver</span></div>
      <div class="warn">ATENCIÓN, LEA ATENTAMENTE ANTES DE ACEPTAR UNA CITA:</div>
      <ul><li>Si usted es Residente temporal o tiene una estancia por estudios, y tiene certificado digital se recomienda el uso de la plataforma MERCURIO para renovar.</li>
      <li>Puede descargar el Modelo oficial de solicitud.</li><li>Puede descargar la tasa.</li></ul></div></div>`,
  },
  icp_citar: {
    url: 'https://icp.administracionelectronica.gob.es/icpplus/citar?p=14&locale=es',
    html: () => `<div class="icp">${ICP_TOP}<div class="box">
      <h2>CITA PREVIA EXTRANJERÍA</h2>
      <div class="lbl">Provincia seleccionada: <b>Córdoba</b></div>
      <div class="lbl">Selecciona Oficina:</div>
      <span class="sel wide" id="ofi"><span class="v">Cualquier oficina</span>${drop(['Cualquier oficina', 'CNP COMISARIA CORDOBA BPEF, Avenida del Mediterraneo, s/n, Córdoba', 'CNP CÓRDOBA TIE, Av. de los Mozárabes, Local (Entrada por Av. América), 19, Córdoba', 'CNP LUCENA-CABRA, Avenida Miguel Cruz Cuenca, 5, LUCENA-CABRA', 'OFICINA EXTRANJEROS, PLAZA DE LA CONSTITUCION, SN, CORDOBA'])}</span>
      <div class="lbl" style="margin-top:18px">Selecciona trámite — TRÁMITES POLICÍA NACIONAL</div>
      <span class="sel wide" id="tram"><span class="v">Despliega para ver trámites disponibles en esta provincia</span>${drop(['POLICIA - RECOGIDA DE TARJETA DE IDENTIDAD DE EXTRANJERO (TIE)', 'POLICIA-CERTIFICADOS Y ASIGNACION NIE', 'POLICÍA - CÉDULA DE INSCRIPCIÓN', 'POLICÍA-TOMA DE HUELLAS (EXPEDICIÓN DE TARJETA) INICIAL, RENOVACIÓN, DUPLICADO Y LEY 14/2013'])}</span>
      <div class="btns"><span class="btn" id="acc">Aceptar</span><span class="btn">Volver</span></div></div></div>`,
  },
  icp_info: {
    url: 'https://icp.administracionelectronica.gob.es/icpplus/acInfo',
    html: () => `<div class="icp">${ICP_TOP}<div class="box">
      <h2>CITA PREVIA EXTRANJERÍA</h2>
      <div class="sub2">POLICÍA-TOMA DE HUELLAS (EXPEDICIÓN DE TARJETA) INICIAL, RENOVACIÓN, DUPLICADO Y LEY 14/2013</div>
      <div class="warn" style="font-size:14px">DOCUMENTACIÓN / INFORMACIÓN ADICIONAL PARA LA EXPEDICIÓN DE LA TARJETA DE IDENTIDAD DE EXTRANJERO:</div>
      <ul id="docs">
        <li id="d1">Justificante de la cita previa reservada.</li>
        <li id="d2">Formulario de solicitud modelo EX-17, debidamente cumplimentado y firmado por el interesado.</li>
        <li id="d3">Documento acreditativo de identidad, original y en vigor: Pasaporte de su país.</li>
        <li id="d4">Justificante del abono de la tasa Modelo 790 Código 012 (impreso en su totalidad, “Ejemplar para la Administración”).</li>
        <li id="d5">Una fotografía reciente en color, tamaño 32x26 milímetros, con fondo uniforme blanco y liso.</li>
      </ul>
      <div class="pres"><div><b>Presentación con Cl@ve</b>A continuación puedes acceder a la reserva de la cita mediante el uso de cl@ve.</div>
      <div id="sin"><b>Presentación sin Cl@ve</b>A continuación puedes acceder a la reserva de la cita, para el trámite y la provincia seleccionados, sin el uso de cl@ve.</div></div>
      </div></div>`,
  },
  icp_entrada: {
    url: 'https://icp.administracionelectronica.gob.es/icpplus/acEntrada',
    html: () => `<div class="icp">${ICP_TOP}<div class="box">
      <h2>CITA PREVIA EXTRANJERÍA</h2>
      <div class="sub2">INTRODUCE LOS DATOS DEL SOLICITANTE DE LA CITA</div>
      <div class="field"><b>Tipo de documento: N.I.E.</b><span class="inp" id="nie"></span></div>
      <div class="imp" id="imp">IMPORTANTE: EL Nº de NIE utilizado en la reserva de cita, así como el nombre, apellidos y nacionalidad, deben coincidir plenamente con los asignados al ciudadano, en caso contrario, la cita no será atendida.</div>
      <div class="field"><b>Nombre y apellidos</b><span class="inp" id="name" style="min-width:520px"></span></div>
      <div class="field"><b>País de nacionalidad</b><span class="sel" id="pais"><span class="v">Seleccionar ...</span>${drop(['ITALIA', 'JAMAICA', 'JAPON', 'JORDANIA', 'KAZAJSTAN'])}</span></div>
      <div class="btns"><span class="btn" id="acc">Aceptar</span><span class="btn">Volver</span></div></div></div>`,
  },
  tasa: {
    url: 'https://sede.policia.gob.es/Tasa790_012/ImpresoRellenar',
    html: () => `<div class="tasa">
      <h2>Tasa modelo 790 Código 012.</h2>
      <div class="note">Reconocimientos, Autorizaciones y Concursos — Rellene los campos del formulario. Los campos con (*) son obligatorios.</div>
      <div class="sec">IDENTIFICACIÓN</div>
      <div class="row"><label class="f">N.I.F./N.I.E. (*)<span class="box" id="t_nie" style="width:180px"></span></label>
        <label class="f">Apellidos y nombre o razón social (*)<span class="box" id="t_name" style="width:420px"></span></label></div>
      <div class="row" style="margin-top:8px"><label class="f">Tipo de vía (*)<span class="box" id="t_via" style="width:110px"></span></label>
        <label class="f">Nombre de la vía pública (*)<span class="box" id="t_calle" style="width:300px"></span></label>
        <label class="f">Núm. (*)<span class="box" id="t_num" style="width:60px"></span></label>
        <label class="f">Piso<span class="box" id="t_piso" style="width:60px"></span></label>
        <label class="f">Municipio (*)<span class="box" id="t_mun" style="width:150px"></span></label>
        <label class="f">Provincia (*)<span class="box" id="t_prov" style="width:150px"></span></label>
        <label class="f">Código Postal (*)<span class="box" id="t_cp" style="width:90px"></span></label></div>
      <div class="sec">AUTOLIQUIDACIÓN</div>
      <span class="radio" id="r_pri"><i></i>Principal</span><span class="radio"><i></i>Complementaria</span>
      <div class="list" style="margin-top:8px">
        <div class="grp">Tarjetas de identidad de extranjeros (TIE) y certificados de registro de residentes comunitarios.</div>
        <div><span class="radio"><i></i></span>.TIE de residencia temporal de familiares de personas con nacionalidad española, Certificado de registro de residente comunitario…</div>
        <div id="tie_row"><span class="radio" id="r_tie"><i></i></span>.TIE que documenta la primera concesión de la autorización de residencia temporal, de estancia o para trabajadores transfronterizos.</div>
        <div><span class="radio"><i></i></span>.TIE que documenta la renovación de la autorización de residencia temporal o la prórroga de la estancia…</div>
      </div>
      <div class="sec">DECLARANTE</div>
      <div class="row"><label class="f">Localidad (*)<span class="box" id="t_loc" style="width:200px"></span></label>
        <label class="f">Fecha (*)<span class="box" id="t_fecha" style="width:130px"></span></label></div>
      <div class="sec">INGRESO</div>
      <div class="row"><label class="f">Importe euros<span class="box" id="t_imp" style="width:110px"></span></label>
        <span class="radio" id="r_ef"><i></i>En efectivo</span><span class="radio"><i></i>E.C. Adeudo en cuenta</span></div>
      <div class="row" style="margin-top:14px"><span class="captcha">x7Kp2</span><span class="box" id="t_cap" style="width:140px"></span></div>
      <div style="margin-top:14px"><span class="btn">Borrar</span><span class="btn" id="dl">Descargar impreso rellenado</span></div>
    </div>`,
  },
};
