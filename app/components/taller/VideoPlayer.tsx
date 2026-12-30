"use client";
import {useState} from 'react';
import type {TallerItem} from '@/lib/taller';
import styles from './taller.module.css';

export default function VideoPlayer({item}:{item:TallerItem}){
  const [loaded,setLoaded]=useState(false);
  if(!item.driveId)return <div className={styles.player}>
    <video controls playsInline preload="metadata" poster={item.poster} src={item.media}>Tu navegador no puede reproducir este vídeo.</video>
  </div>;
  const url='https://drive.google.com/file/d/'+encodeURIComponent(item.driveId);
  return <div>
    <div className={styles.player}>
      {loaded ? <iframe title={'Vídeo: '+item.title} src={url+'/preview'} allow="fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>
        : <div className={styles.drivePrompt} style={item.poster?{backgroundImage:'linear-gradient(#07101db3,#07101dcc),url('+item.poster+')'}:undefined}>
          <button type="button" className={styles.primary} onClick={()=>setLoaded(true)}>▶ Cargar vídeo de Google Drive</button>
          <span>El reproductor se conecta a Google Drive.</span>
        </div>}
    </div>
    <a className={styles.driveLink} href={url+'/view'} target="_blank" rel="noopener noreferrer">Abrir en Drive ↗</a>
  </div>;
}
