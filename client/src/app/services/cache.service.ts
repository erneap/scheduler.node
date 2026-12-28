import { Injectable } from '@angular/core';

interface StringInterface {
  string: string;
}

@Injectable({
  providedIn: 'root'
})
export abstract class CacheService {
  protected getItem<T>(key: string): T | undefined {
    const data = sessionStorage.getItem(key)
    if (data && data !== 'undefined' ) {
      const value =  JSON.parse(data)
      if (value.string) {
        return value.string;
      } else {
        return value;
      }
    }
    return undefined;
  }

  protected setItem(key: string, data: object | string) {
    if (typeof data === 'string') {
      const value: StringInterface = {string: data}
      sessionStorage.setItem(key, JSON.stringify(value));
    } else {
      sessionStorage.setItem(key, JSON.stringify(data));
    }
  }

  protected removeItem(key: string) {
    sessionStorage.removeItem(key)
  }

  protected clear() {
    sessionStorage.clear()
  }

  protected getLocalItem<T>(key: string): T | undefined {
    const data = localStorage.getItem(key)
    if (data && data !== 'undefined') {
      return JSON.parse(data)
    }
    return undefined;
  }

  protected setLocalItem(key: string, data: object | string) {
    if (typeof data === 'string') {
      localStorage.setItem(key, data)
    }
    localStorage.setItem(key, JSON.stringify(data))
  }

  protected removeLocalItem(key: string) {
    localStorage.removeItem(key)
  }

  protected clearLocal() {
    localStorage.clear()
  }
}
