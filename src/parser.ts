import * as fs from 'fs';
import * as path from 'path';
import { TraceEvent, BaseEvent } from './types';

export function parseTraceFile(filePath: string): TraceEvent[] {
  const absolutePath = path.resolve(filePath);
  
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Trace file not found: ${absolutePath}`);
  }

  const content = fs.readFileSync(absolutePath, 'utf-8');
  const lines = content.split('\n').filter(line => line.trim() !== '');
  
  const events: TraceEvent[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    try {
      const event = JSON.parse(lines[i]) as BaseEvent;
      events.push(event as TraceEvent);
    } catch (e) {
      console.warn(`Warning: Failed to parse line ${i + 1}: ${(e as Error).message}`);
    }
  }
  
  return events;
}

export function parseTraceDirectory(dirPath: string): TraceEvent[] {
  const absolutePath = path.resolve(dirPath);
  
  if (!fs.existsSync(absolutePath)) {
    throw new Error(`Directory not found: ${absolutePath}`);
  }

  const stat = fs.statSync(absolutePath);
  
  if (stat.isFile()) {
    return parseTraceFile(absolutePath);
  }

  const allEvents: TraceEvent[] = [];
  
  function walkDirectory(currentPath: string) {
    const entries = fs.readdirSync(currentPath, { withFileTypes: true });
    
    for (const entry of entries) {
      const entryPath = path.join(currentPath, entry.name);
      
      if (entry.isDirectory()) {
        walkDirectory(entryPath);
      } else if (entry.isFile() && (entry.name.endsWith('.jsonl') || entry.name.endsWith('.json'))) {
        if (entry.name.startsWith('rollout') || entry.name.includes('session')) {
          try {
            const events = parseTraceFile(entryPath);
            allEvents.push(...events);
          } catch (e) {
            console.warn(`Warning: Failed to parse ${entryPath}: ${(e as Error).message}`);
          }
        }
      }
    }
  }
  
  walkDirectory(absolutePath);
  
  return allEvents.sort((a, b) => 
    new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
}
