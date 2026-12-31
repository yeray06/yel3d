import { escaparate } from '@/lib/bd'
import { pagina } from '@/lib/seo'

export const metadata = pagina('/privacidad', 'Privacidad y cookies | YEL3D', 'Qué datos trata YEL3D cuando haces un pedido, para qué los usa y cómo pedir que los borre.')
export default async function Privacidad() {
  const { ajustes: a } = await escaparate()
  return (
    <article className="ancho legal">
      <h1>Privacidad y cookies</h1>
      <h2>Quién trata tus datos</h2><p>{a.titular || 'YEL3D'}. Puedes escribir a <a href={`mailto:${a.correo}`}>{a.correo}</a>.</p>
      <h2>Qué datos y para qué</h2><p>Los que nos des al escribirnos: tu nombre, tu teléfono o correo y los detalles del pedido. Los usamos para preparar el pedido, cobrarlo y entregarlo. No los usamos para mandarte publicidad.</p>
      <h2>Por qué podemos usarlos</h2><p>Porque hacen falta para atender lo que nos pides y cumplir el pedido, y porque la ley obliga a guardar las facturas.</p>
      <h2>Cuánto tiempo</h2><p>Lo que dure el pedido y, después, los plazos que marca la ley para facturas y reclamaciones.</p>
      <h2>Con quién se comparten</h2><p>No los vendemos ni los cedemos. Pasan por las herramientas con las que hablamos contigo, que son WhatsApp y Gmail, y por la empresa de transporte si hay envío. WhatsApp y Google pueden tratar datos fuera de la Unión Europea con las garantías que explican en sus políticas.</p>
      <h2>Lo que guarda esta web</h2><p>No hay cookies de publicidad ni de análisis. El pedido que vas juntando se queda en tu navegador, no nos llega hasta que lo mandas. Solo la zona privada de la tienda usa una cookie, para mantener la sesión de quien la administra.</p>
      <p>La web está alojada en Netlify, que apunta la dirección IP de las visitas para que el servicio funcione y sea seguro.</p>
      <h2>Tus derechos</h2><p>Puedes pedir ver, corregir, borrar o llevarte tus datos, y oponerte a que los usemos o limitarlo, escribiendo a ese correo. Si no te atendemos bien, puedes reclamar ante la <a href="https://www.aepd.es/" target="_blank" rel="noopener">Agencia Española de Protección de Datos</a>.</p>
    </article>
  )
}
