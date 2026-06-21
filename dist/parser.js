"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseTraceFile = parseTraceFile;
exports.parseTraceDirectory = parseTraceDirectory;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
function parseTraceFile(filePath) {
    const absolutePath = path.resolve(filePath);
    if (!fs.existsSync(absolutePath)) {
        throw new Error(`Trace file not found: ${absolutePath}`);
    }
    const content = fs.readFileSync(absolutePath, 'utf-8');
    const lines = content.split('\n').filter(line => line.trim() !== '');
    const events = [];
    for (let i = 0; i < lines.length; i++) {
        try {
            const event = JSON.parse(lines[i]);
            events.push(event);
        }
        catch (e) {
            console.warn(`Warning: Failed to parse line ${i + 1}: ${e.message}`);
        }
    }
    return events;
}
function parseTraceDirectory(dirPath) {
    const absolutePath = path.resolve(dirPath);
    if (!fs.existsSync(absolutePath)) {
        throw new Error(`Directory not found: ${absolutePath}`);
    }
    const stat = fs.statSync(absolutePath);
    if (stat.isFile()) {
        return parseTraceFile(absolutePath);
    }
    const allEvents = [];
    function walkDirectory(currentPath) {
        const entries = fs.readdirSync(currentPath, { withFileTypes: true });
        for (const entry of entries) {
            const entryPath = path.join(currentPath, entry.name);
            if (entry.isDirectory()) {
                walkDirectory(entryPath);
            }
            else if (entry.isFile() && (entry.name.endsWith('.jsonl') || entry.name.endsWith('.json'))) {
                if (entry.name.startsWith('rollout') || entry.name.includes('session')) {
                    try {
                        const events = parseTraceFile(entryPath);
                        allEvents.push(...events);
                    }
                    catch (e) {
                        console.warn(`Warning: Failed to parse ${entryPath}: ${e.message}`);
                    }
                }
            }
        }
    }
    walkDirectory(absolutePath);
    return allEvents.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}
//# sourceMappingURL=parser.js.map