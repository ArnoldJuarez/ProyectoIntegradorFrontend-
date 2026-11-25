import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { ErrorDeApi, type CorreoEnviado } from "../api";

/**
 * El formulario para mandarle al cliente un correo con sus entradas.
 *
 * Se usa en dos fichas: la del pedido (reenvía las entradas de esa compra) y la
 * del cliente (una alerta con asunto, que lleva todas sus entradas de noches
 * próximas). Va plegado: es una acción puntual y no debe ocupar la ficha.
 *
 * El envío es siempre manual. El servidor decide qué entradas van —solo las
 * válidas— y deja apuntado el envío en el historial del cliente.
 */
export function EnviarPorCorreo({
  destinatario,
  conAsunto = false,
  explicacion,
  enviar,
  alEnviar,
}: {
  /** El correo al que va a llegar, para que quien envía lo vea antes. */
  destinatario: string | null;
  /** La alerta al cliente lleva asunto; el reenvío de un pedido no. */
  conAsunto?: boolean;
  explicacion: string;
  enviar: (asunto: string, mensaje: string) => Promise<CorreoEnviado>;
  alEnviar?: () => void;
}) {
  const [abierto, setAbierto] = useState(false);
  const [asunto, setAsunto] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [fallo, setFallo] = useState<string | null>(null);

  if (!destinatario) {
    return <p className="aviso">Este cliente no tiene correo: no se le pueden enviar entradas.</p>;
  }

  if (!abierto) {
    return (
      <p>
        <button type="button" className="boton-secundario" onClick={() => setAbierto(true)}>
          Enviar entradas por correo
        </button>
      </p>
    );
  }

  async function confirmar(e: FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setFallo(null);
    try {
      const hecho = await enviar(asunto, mensaje);
      toast.success(hecho.mensaje);
      setAbierto(false);
      setAsunto("");
      setMensaje("");
      alEnviar?.();
    } catch (err) {
      // El motivo del servidor se enseña tal cual: «no está pagado», «falta
      // configurar el correo»… Es lo que dice qué hacer a continuación.
      setFallo(err instanceof ErrorDeApi ? err.message : "No se pudo enviar el correo.");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form
      className="formulario envio-correo"
      onSubmit={(e) => void confirmar(e)}
      aria-label="Enviar por correo"
    >
      <p className="campo--ancho envio-correo__destino">
        Se enviará a <strong>{destinatario}</strong>. {explicacion}
      </p>

      {fallo && <p className="aviso aviso--error campo--ancho">{fallo}</p>}

      {conAsunto && (
        <label className="campo campo--ancho">
          Asunto
          <input
            value={asunto}
            onChange={(e) => setAsunto(e.target.value)}
            maxLength={150}
            placeholder="Tus entradas de Ssiomama"
          />
        </label>
      )}

      <label className="campo campo--ancho">
        Mensaje (opcional)
        <textarea
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          rows={3}
          maxLength={2000}
          placeholder="Ej.: Te reenviamos tus entradas. Las puertas abren a las 23:30."
        />
      </label>

      <div className="formulario__acciones">
        <button
          type="button"
          className="boton-secundario"
          onClick={() => {
            setAbierto(false);
            setFallo(null);
          }}
          disabled={enviando}
        >
          Cancelar
        </button>
        <button type="submit" disabled={enviando}>
          {enviando ? "Enviando…" : "Enviar correo"}
        </button>
      </div>
    </form>
  );
}
