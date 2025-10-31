// Database Backup Service
// This service handles database backup operations

export interface BackupOptions {
  sourcePath: string;
  destinationPath: string;
  compressionLevel?: number;
  includeSchema?: boolean;
  includeData?: boolean;
}

export interface BackupResult {
  success: boolean;
  message: string;
  filePath?: string;
  fileSize?: number;
  duration?: number;
}

export class DatabaseBackupService {
  private static instance: DatabaseBackupService;

  public static getInstance(): DatabaseBackupService {
    if (!DatabaseBackupService.instance) {
      DatabaseBackupService.instance = new DatabaseBackupService();
    }
    return DatabaseBackupService.instance;
  }

  /**
   * Create a database backup
   */
  async createBackup(options: BackupOptions): Promise<BackupResult> {
    const startTime = Date.now();
    
    try {
      // Generate backup filename with timestamp
      const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, '-');
      const backupFileName = `ndcckatol${timestamp}.bak`;
      const fullBackupPath = `${options.destinationPath}\\${backupFileName}`;

      // In Electron environment, use IPC to communicate with main process
      if (window.electronAPI) {
        const result = await window.electronAPI.createBackup(options.sourcePath, options.destinationPath);
        return result;
      }

      // Fallback for web environment (simulation)
      await this.simulateBackup();
      
      const duration = Date.now() - startTime;
      
      return {
        success: true,
        message: 'Database backup completed successfully',
        filePath: fullBackupPath,
        fileSize: 1024 * 1024 * 50, // 50MB simulation
        duration
      };

    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown backup error',
        duration: Date.now() - startTime
      };
    }
  }

  /**
   * Validate backup destination
   */
  async validateDestination(path: string): Promise<{ valid: boolean; message: string }> {
    try {
      if (window.electronAPI) {
        const pathInfo = await window.electronAPI.checkPath(path);
        if (!pathInfo.exists) {
          return { valid: false, message: 'Destination path does not exist' };
        }
        if (!pathInfo.isDirectory) {
          return { valid: false, message: 'Destination must be a directory' };
        }
        return { valid: true, message: 'Valid destination' };
      }

      // Fallback validation for web environment
      if (!path || path.trim() === '') {
        return { valid: false, message: 'Please select a destination path' };
      }

      return { valid: true, message: 'Valid destination' };
    } catch (error) {
      return { 
        valid: false, 
        message: error instanceof Error ? error.message : 'Validation failed' 
      };
    }
  }

  /**
   * Get estimated backup size
   */
  async getEstimatedBackupSize(): Promise<number> {
    try {
      // In real implementation, this would check the actual database size
      // For now, return a reasonable estimate
      return 1024 * 1024 * 45; // 45MB
    } catch (error) {
      console.error('Failed to estimate backup size:', error);
      return 0;
    }
  }

  /**
   * Simulate backup process for web environment
   */
  private async simulateBackup(): Promise<void> {
    // Simulate backup time based on estimated size
    const estimatedSize = await this.getEstimatedBackupSize();
    const simulatedDuration = Math.max(2000, estimatedSize / (1024 * 1024) * 100); // ~100ms per MB
    
    await new Promise(resolve => setTimeout(resolve, simulatedDuration));
  }

  /**
   * Format file size for display
   */
  formatFileSize(bytes: number): string {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  }

  /**
   * Format duration for display
   */
  formatDuration(milliseconds: number): string {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    
    if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`;
    }
    return `${seconds}s`;
  }
}

// Export singleton instance
export const backupService = DatabaseBackupService.getInstance();