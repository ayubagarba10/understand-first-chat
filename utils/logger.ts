type LogLevel = "info" | "warn" | "error" | "debug"

interface LogEntry {
  level: LogLevel
  message: string
  timestamp: number
  context?: string
  error?: unknown
}

class Logger {
  private logs: LogEntry[] = []
  private maxLogs = 100

  log(level: LogLevel, message: string, context?: string, error?: unknown) {
    const entry: LogEntry = {
      level,
      message,
      timestamp: Date.now(),
      context,
      error,
    }

    this.logs.push(entry)

    // Keep only recent logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs)
    }

    // Console output with formatting
    const prefix = `[${level.toUpperCase()}]${context ? ` [${context}]` : ""}`
    const consoleMethod = level === "error" ? "error" : level === "warn" ? "warn" : "log"

    console[consoleMethod](prefix, message, error || "")
  }

  info(message: string, context?: string) {
    this.log("info", message, context)
  }

  warn(message: string, context?: string) {
    this.log("warn", message, context)
  }

  error(message: string, context?: string, error?: unknown) {
    this.log("error", message, context, error)
  }

  debug(message: string, context?: string) {
    this.log("debug", message, context)
  }

  getLogs() {
    return this.logs
  }

  clearLogs() {
    this.logs = []
  }
}

export const logger = new Logger()
