import { WebSocketServer } from 'ws'
import http from 'http'

const server = http.createServer()
const wss = new WebSocketServer({ noServer: true })

server.on('upgrade', (request, socket, head) => {
  const { url } = request
  if (!url) return socket.destroy()
  if (!url.startsWith('/api/transactions/ws') && !url.startsWith('/api/notifications/ws')) {
    return socket.destroy()
  }
  wss.handleUpgrade(request, socket as any, head, (ws) => {
    ;(ws as any).channel = url
    wss.emit('connection', ws, request)
  })
})

wss.on('connection', (ws: any) => {
  const channel: string = ws.channel
  ws.send(JSON.stringify({ type: 'connected', channel }))
})

function broadcast(path: string, payload: any) {
  const msg = JSON.stringify(payload)
  for (const client of wss.clients) {
    const c: any = client as any
    if (c.readyState === 1 && c.channel?.startsWith(path)) {
      c.send(msg)
    }
  }
}

// Emit mock messages periodically
setInterval(() => {
  const tx = {
    transactionId: `T-${Math.floor(Math.random()*100000)}`,
    paymentId: `P-${Math.floor(Math.random()*100000)}`,
    fromAccountNumber: '1234567890',
    toAccountNumber: '0987654321',
    amount: Math.round(Math.random()*1000)+1,
    currency: Math.random() > 0.5 ? 'USD' : 'KHR',
    transactionType: 'TRANSFER',
    status: Math.random() > 0.8 ? 'FAILED' : 'COMPLETED',
    description: 'WS transaction',
    updatedAt: new Date().toISOString(),
    createdBy: 'ws',
    metadata: {}
  }
  broadcast('/api/transactions/ws', tx)
}, 4000)

setInterval(() => {
  const n = {
    id: `N-${Math.floor(Math.random()*100000)}`,
    transactionId: `T-${Math.floor(Math.random()*100000)}`,
    message: 'New transaction event',
    status: 'INFO',
    isRead: false,
    timestamp: Date.now(),
    type: 'TRANSACTION',
    recipient: 'admin'
  }
  broadcast('/api/notifications/ws', n)
}, 7000)

const PORT = 8888
server.listen(PORT, () => {
  console.log(`WS server listening on ws://127.0.0.1:${PORT}`)
})