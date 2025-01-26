import { Injectable } from '@angular/core';
import * as CryptoJS from 'crypto-js';

@Injectable({
  providedIn: 'root'
})
export class EncryptionService {

  constructor() { }

  private secretKey = 'performance_secret_key987654321';

  encrypt(value: string): string {
    const encrypted = CryptoJS.AES.encrypt(value, this.secretKey).toString();
    return this.makeUrlSafe(encrypted); // Make it URL-safe
  }

  decrypt(encryptedValue: string): string {
    const urlSafeValue = this.revertUrlSafe(encryptedValue); // Revert URL-safe encoding
    const bytes = CryptoJS.AES.decrypt(urlSafeValue, this.secretKey);
    return bytes.toString(CryptoJS.enc.Utf8);
  }

  // Convert to URL-safe string
  private makeUrlSafe(value: string): string {
    return value.replace(/\//g, '_').replace(/\+/g, '-').replace(/=/g, '.');
  }

  // Revert URL-safe string to original format
  private revertUrlSafe(value: string): string {
    return value.replace(/_/g, '/').replace(/-/g, '+').replace(/\./g, '=');
  }
}
