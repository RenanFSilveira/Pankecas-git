// Utilitários para verificação de horário de funcionamento
//
// Horário padrão: Terça a Domingo, das 17:30 às 22h (segunda fechado).
// EXCEÇÃO: em dezembro/2026 a loja abre também às segundas-feiras.
// A exceção expira sozinha em 01/01/2027, sem precisar de novo deploy.

const ABRE_HORA = 17
const ABRE_MINUTO = 30
const FECHA_HORA = 22

// Segunda aberta em dezembro/2026 (mês 11 = dezembro no JS)
function segundaAbertaExcecao(date: Date): boolean {
  return date.getFullYear() === 2026 && date.getMonth() === 11
}

export function isOpenDay(date: Date): boolean {
  const dayOfWeek = date.getDay() // 0 = Domingo, 1 = Segunda, ..., 6 = Sábado
  if (dayOfWeek !== 1) return true
  return segundaAbertaExcecao(date)
}

export function getHorarioFuncionamentoTexto(date: Date = new Date()): string {
  return segundaAbertaExcecao(date)
    ? "todos os dias, das 17:30 às 22h"
    : "de Terça a Domingo, das 17:30 às 22h"
}

export function getStoreStatus() {
  const now = new Date()
  const currentHour = now.getHours()
  const currentMinutes = now.getMinutes()

  const dentroDoHorario =
    (currentHour === ABRE_HORA && currentMinutes >= ABRE_MINUTO) ||
    (currentHour > ABRE_HORA && currentHour < FECHA_HORA)

  const isOpen = isOpenDay(now) && dentroDoHorario

  let nextOpenTime: Date | null = null

  if (!isOpen) {
    const antesDeAbrir =
      currentHour < ABRE_HORA || (currentHour === ABRE_HORA && currentMinutes < ABRE_MINUTO)

    nextOpenTime = new Date(now)
    nextOpenTime.setHours(ABRE_HORA, ABRE_MINUTO, 0, 0)

    // Se hoje não é dia de abrir ou já passou do horário, avança para o próximo dia aberto
    if (!isOpenDay(now) || !antesDeAbrir) {
      do {
        nextOpenTime.setDate(nextOpenTime.getDate() + 1)
      } while (!isOpenDay(nextOpenTime))
    }
  }

  return { isOpen, nextOpenTime }
}

export function formatNextOpenTime(nextOpenTime: Date): string {
  const now = new Date();
  const isToday = nextOpenTime.getDate() === now.getDate() &&
                  nextOpenTime.getMonth() === now.getMonth() &&
                  nextOpenTime.getFullYear() === now.getFullYear();

  if (isToday) {
    // Se for hoje, mostra apenas o horário
    return `hoje às ${nextOpenTime.getHours()}:${nextOpenTime.getMinutes().toString().padStart(2, '0')}`;
  } else {
    // Se for outro dia, mostra a data completa
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      hour: '2-digit',
      minute: '2-digit',
    };

    return nextOpenTime.toLocaleDateString('pt-BR', options);
  }
}
