import { NextResponse } from 'next/server';

// Digital Asset Links: diz ao Android que o app com.estudaai.app é deste site, para ele abrir em tela cheia
// (sem barra de endereço). ANDROID_SHA256 = impressão digital da chave do APK (veja a página do Release).
// Aceita várias, separadas por vírgula.
export function GET() {
  const digitais = (process.env.ANDROID_SHA256 ?? '').split(',').map(s => s.trim().toUpperCase()).filter(Boolean);
  return NextResponse.json(digitais.length ? [{
    relation: ['delegate_permission/common.handle_all_urls'],
    target: { namespace: 'android_app', package_name: process.env.ANDROID_PACKAGE ?? 'com.estudaai.app', sha256_cert_fingerprints: digitais },
  }] : [], { headers: { 'cache-control': 'public, max-age=3600' } });
}
