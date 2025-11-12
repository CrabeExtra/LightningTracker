import WebSocket from 'ws';
import { Logger } from '@nestjs/common';
import { Connection } from 'typeorm/browser';
import { Strike } from 'src/Database/entities/strike';

const logger = new Logger('WebsocketService');

let ws: WebSocket | null = null;

interface strikesDataExternal {
  time: number,
  lat: number,
  lon: number,
  del: number
}

/**
 * Opens the WebSocket connection and listens indefinitely.
 * @param url WebSocket URL
 * @param onMessage Callback for incoming messages
 */
export function listen(url: string, send: string, onMessage: (data: any) => void) {
  if (ws) {
    console.warn('WebSocket already open');
    return;
  }

  logger.log(`WS URL: ${url}`);
  logger.log(`WS initial msg: ${send}`);

  ws = new WebSocket(url, {
    family: 4
  });
  
  ws.on('open', () => {
    logger.log('WebSocket connected. Sending init.');
    ws?.send(send);
    logger.log('Init sent.');
  });

  ws.on('message', (data: object) => {
    try {
      
      let parsed: {strokes: strikesDataExternal[]};

      try {
        parsed = JSON.parse(data.toString());
      } catch(e) {
        logger.log(`New message not in valid format, ignoring. Message: ${data.toString()}`)
        return;
      }
      
      
      (parsed.strokes as strikesDataExternal[]).map((strike) => {
        onMessage({
          time: new Date(strike.time),
          latitude: strike.lat,
          longitude: strike.lon,
          delay: `${strike.del}`
        } as Strike);
      });
    } catch (err) {
      logger.error('Failed to parse message:', err);
    }
  });

  ws.on('close', () => {
    logger.log('WebSocket disconnected');
    ws = null;
  });

  ws.on('error', (err: Error) => {
    logger.error('WebSocket error:', err);
  });
}

/**
 * Closes the WebSocket connection gracefully.
 */
export function close() {
  if (ws) {
    ws.close();
    ws = null;
    logger.log('WebSocket closed manually');
  } else {
    console.warn('WebSocket is not open');
  }
}