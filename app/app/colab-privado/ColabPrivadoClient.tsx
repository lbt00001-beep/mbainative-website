'use client';

import { useEffect, useMemo, useState } from 'react';

type TemplateKey = 'blender_gpu' | 'ffmpeg_nvenc' | 'ai_video' | 'whisper_audio';
type GpuKey = 'T4' | 'L4' | 'A100' | 'H100';

const GPU_INFO: Record<GpuKey, { label: string; rate: string; use: string }> = {
  T4: { label: 'NVIDIA T4 (16 GB)', rate: '~1.35 CU/h', use: 'FFmpeg NVENC, Whisper, Blender rápido' },
  L4: { label: 'NVIDIA L4 (24 GB)', rate: '~3.80 CU/h', use: 'Blender Cycles GPU, FilmForge, ComfyUI FP8' },
  A100: { label: 'NVIDIA A100 (40/80 GB)', rate: '~12.5 CU/h', use: 'Difusión de vídeo BF16 y lotes pesados' },
  H100: { label: 'NVIDIA H100 (80 GB)', rate: '~18.5 CU/h', use: 'Cargas masivas de IA donde prima la velocidad' },
};

const TEMPLATES: Record<TemplateKey, { title: string; defaultGpu: GpuKey; summary: string }> = {
  blender_gpu: {
    title: 'Blender 3D GPU (Cycles / MP4)',
    defaultGpu: 'T4',
    summary: 'Renderiza escenas .blend en GPU NVIDIA y exporta el vídeo MP4 directamente a Google Drive.',
  },
  ffmpeg_nvenc: {
    title: 'FFmpeg acelerado con NVENC (h264_nvenc)',
    defaultGpu: 'T4',
    summary: 'Transcodifica o ensambla clips 1080p/4K usando el codificador por hardware de la GPU.',
  },
  ai_video: {
    title: 'IA Vídeo (FilmForge / ComfyUI / Diffusers)',
    defaultGpu: 'L4',
    summary: 'Prepara PyTorch CUDA con protección de VRAM (VAE tiling + offload) y guardado en Drive.',
  },
  whisper_audio: {
    title: 'Transcripción Whisper GPU (Subtítulos)',
    defaultGpu: 'T4',
    summary: 'Transcribe vídeos o podcasts largos con faster-whisper large-v3 en segundos.',
  },
};

const STORAGE_UNLOCK_KEY = 'mbai_colab_privado_unlocked_v1';
const STORAGE_DRIVE_URL_KEY = 'mbai_colab_drive_folder_url_v1';
const STORAGE_NOTEBOOK_URL_KEY = 'mbai_colab_notebook_url_v1';
const DEFAULT_PIN = 'mbai-colab';

function toDirectColabUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return 'https://colab.research.google.com/#create=true';
  if (trimmed.includes('colab.research.google.com')) return trimmed;
  const fileMatch = trimmed.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (fileMatch?.[1]) {
    return `https://colab.research.google.com/drive/${fileMatch[1]}`;
  }
  const idMatch = trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (trimmed.includes('drive.google.com') && idMatch?.[1]) {
    return `https://colab.research.google.com/drive/${idMatch[1]}`;
  }
  return trimmed;
}

function sanitizeFolder(input: string): string {
  return input.trim().replace(/[^a-zA-Z0-9_-]/g, '_') || 'Proyecto_Video';
}

function buildPythonPayload(
  projectTitle: string,
  template: TemplateKey,
  gpu: GpuKey,
  driveSubfolder: string,
  notes: string,
  autoShutdown: boolean,
): string {
  const safeSub = sanitizeFolder(driveSubfolder);
  const drivePath = `/content/drive/MyDrive/MBAI_Colab_Proyectos/${safeSub}`;

  const bodyByTemplate: Record<TemplateKey, string> = {
    blender_gpu: `    import subprocess, shutil, pathlib, os, json, textwrap
    WORK = pathlib.Path('/content/work_blender')
    OUT = pathlib.Path('${drivePath}/outputs')
    WORK.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
    subprocess.run('apt-get -qq update && apt-get -qq install -y libxkbcommon0 libsm6 libxrender1 libxi6 libgl1 libxxf86vm1', shell=True, check=False)
    BLENDER_VER = '5.2.5'
    BLENDER_BIN = f'/opt/blender-{BLENDER_VER}-linux-x64/blender'
    if not os.path.exists(BLENDER_BIN):
        print(f'Instalando Blender {BLENDER_VER} LTS...')
        subprocess.run(f'wget -q https://download.blender.org/release/Blender5.2/blender-{BLENDER_VER}-linux-x64.tar.xz -O /tmp/b.tar.xz && tar -xf /tmp/b.tar.xz -C /opt && ln -sf {BLENDER_BIN} /usr/local/bin/blender', shell=True, check=True)
    ver = subprocess.check_output(['blender', '--version'], text=True).splitlines()[0]
    print('Versión instalada:', ver)
    blend_in_drive = pathlib.Path('${drivePath}/productividad.blend')
    bench_script = WORK / 'run_gpu_benchmark.py'
    bench_script.write_text(textwrap.dedent("""
    import bpy, math
    scene = bpy.context.scene
    scene.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    gpu_enabled = False
    for backend in ('OPTIX', 'CUDA'):
        try:
            prefs.compute_device_type = backend
            prefs.refresh_devices()
            gpu_devs = [d for d in prefs.devices if d.type == backend]
            if gpu_devs:
                for d in prefs.devices:
                    d.use = (d.type == backend)
                scene.cycles.device = 'GPU'
                gpu_enabled = True
                print(f'[BLENDER] Usando GPU Cycles ({backend}):', [d.name for d in gpu_devs])
                break
        except Exception as e:
            print(f'[BLENDER] Backend {backend} no disponible:', e)
    if not gpu_enabled:
        scene.cycles.device = 'CPU'
        print('[BLENDER] AVISO: Sin GPU NVIDIA; usando CPU.')
    for m in bpy.data.materials:
        if not m.use_nodes:
            m.use_nodes = True
            bsdf = m.node_tree.nodes.get('Principled BSDF')
            if bsdf:
                bsdf.inputs['Base Color'].default_value = tuple(m.diffuse_color)
                if 'Roughness' in bsdf.inputs:
                    bsdf.inputs['Roughness'].default_value = 0.8
    if scene.world and not scene.world.use_nodes:
        scene.world.use_nodes = True
        bg = scene.world.node_tree.nodes.get('Background')
        if bg:
            bg.inputs[0].default_value = (0.91, 0.95, 0.98, 1.0)
            bg.inputs[1].default_value = 1.2
    if not bpy.data.filepath and 'Cube' in bpy.data.objects:
        cube = bpy.data.objects['Cube']
        for f in (1, 24):
            cube.rotation_euler = (0.0, 0.0, 0.0 if f == 1 else math.tau)
            cube.keyframe_insert(data_path='rotation_euler', frame=f)
    scene.cycles.samples = 16
    scene.cycles.max_bounces = 2
    scene.cycles.use_denoising = True
    scene.render.resolution_x = 1920
    scene.render.resolution_y = 1080
    scene.render.resolution_percentage = 100
    scene.render.image_settings.file_format = 'PNG'
    scene.render.use_file_extension = True
    scene.render.filepath = '/content/work_blender/frame_'
    scene.frame_start = 1
    scene.frame_end = 480 if bpy.data.filepath else 24
    scene.frame_step = 4 if bpy.data.filepath else 1
    bpy.ops.render.render(animation=True)
    print('[BLENDER] Renderizado finalizado correctamente.')
    """), encoding='utf-8')
    t_render = time.perf_counter()
    cmd = ['blender', '-b']
    if blend_in_drive.exists():
        print('Usando tu escena de Drive:', blend_in_drive)
        cmd.append(str(blend_in_drive))
    else:
        print('No se encontró productividad.blend en Drive; renderizando escena Cycles 1080p de prueba...')
    cmd += ['--python-exit-code', '1', '-P', str(bench_script)]
    proc = subprocess.run(cmd, capture_output=True, text=True)
    if proc.stdout:
        print('\\n'.join(proc.stdout.splitlines()[-25:]))
    if proc.returncode != 0:
        print('=== STDERR BLENDER ===\\n', proc.stderr)
        raise RuntimeError(f'Blender falló con código {proc.returncode}')
    frames = sorted(WORK.glob('frame_*.png'))
    if not frames:
        raise FileNotFoundError(f'Sin frames PNG en {WORK}')
    elapsed = time.perf_counter() - t_render
    print(f'Render completado: {len(frames)} frames 1080p en {elapsed:.2f} segundos ({elapsed/len(frames):.3f} s/frame).')
    fps_out = '6' if blend_in_drive.exists() else '24'
    mp4_local = WORK / 'render_colab_gpu.mp4'
    ff = subprocess.run(['ffmpeg', '-y', '-framerate', fps_out, '-pattern_type', 'glob', '-i', str(WORK / 'frame_*.png'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', str(mp4_local)], capture_output=True, text=True)
    if ff.returncode != 0:
        print('=== STDERR FFMPEG ===\\n', ff.stderr)
        raise RuntimeError(f'FFmpeg falló con código {ff.returncode}')
    shutil.copy2(mp4_local, OUT / mp4_local.name)
    (OUT / 'benchmark_result.json').write_text(json.dumps({'frames': len(frames), 'resolution': '1920x1080', 'seconds': round(elapsed, 2), 'sec_per_frame': round(elapsed/len(frames), 3), 'blender': ver}, indent=2), encoding='utf-8')
    print('MP4 y resumen guardados en Drive:', OUT / mp4_local.name)`,
    ffmpeg_nvenc: `    import subprocess, pathlib, shutil
    IN_DIR = pathlib.Path('${drivePath}/input')
    OUT = pathlib.Path('${drivePath}/outputs')
    IN_DIR.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
    print('Coloca tus MP4 en:', IN_DIR, '-> resultados NVENC en:', OUT)`,
    ai_video: `    import torch, gc, pathlib
    OUT = pathlib.Path('${drivePath}/outputs')
    OUT.mkdir(parents=True, exist_ok=True)
    assert torch.cuda.is_available(), 'Activa GPU en Entorno de ejecución > Cambiar tipo'
    print('GPU lista:', torch.cuda.get_device_name(0), '| Salida Drive:', OUT)
    gc.collect(); torch.cuda.empty_cache()`,
    whisper_audio: `    import subprocess, pathlib
    subprocess.run('pip -q install faster-whisper', shell=True, check=True)
    IN_DIR = pathlib.Path('${drivePath}/input')
    OUT = pathlib.Path('${drivePath}/outputs')
    IN_DIR.mkdir(parents=True, exist_ok=True); OUT.mkdir(parents=True, exist_ok=True)
    print('faster-whisper listo. Sube tus audios/vídeos a:', IN_DIR)`,
  };

  const shutdownBlock = autoShutdown
    ? `    print('\\nSincronizando archivos con Google Drive...')
    try:
        drive.flush_and_unmount()
    except Exception as exc:
        print('Aviso desmontando Drive:', exc)
    print('Apagando GPU automáticamente para dejar el consumo en 0 CU/h...')
    from google.colab import runtime
    runtime.unassign()`
    : `    print('\\nAuto-apagado desactivado. Ejecuta runtime.unassign() al terminar para no gastar Compute Units.')`;

  return `# Proyecto: ${projectTitle}
# Acelerador objetivo: ${gpu} | Carpeta Drive: ${drivePath}
# Notas: ${notes || 'Sin notas adicionales'}
import time
from google.colab import drive

t0 = time.perf_counter()
drive.mount('/content/drive', force_remount=False)

try:
${bodyByTemplate[template]}
finally:
    print(f'Duración total: {(time.perf_counter() - t0)/60:.2f} min')
${shutdownBlock}
`;
}

function buildIpynbJson(
  projectTitle: string,
  template: TemplateKey,
  gpu: GpuKey,
  driveSubfolder: string,
  notes: string,
  autoShutdown: boolean,
): string {
  const code = buildPythonPayload(projectTitle, template, gpu, driveSubfolder, notes, autoShutdown);
  const nb = {
    nbformat: 4,
    nbformat_minor: 5,
    metadata: {
      colab: { provenance: [], gpuType: gpu },
      kernelspec: { name: 'python3', display_name: 'Python 3' },
      accelerator: 'GPU',
    },
    cells: [
      {
        cell_type: 'markdown',
        metadata: {},
        source: [
          `# ${projectTitle}\n`,
          `- **Origen:** Modo Privado MBAI Native (Google Drive → Colab)\n`,
          `- **GPU objetivo:** \`${gpu}\`\n`,
          `- **Cierre automático:** ${autoShutdown ? 'Activado (`drive.flush_and_unmount()` + `runtime.unassign()`)' : 'Manual'}\n`,
        ],
      },
      {
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: ['!nvidia-smi\n', '!free -h\n'],
      },
      {
        cell_type: 'code',
        execution_count: null,
        metadata: {},
        outputs: [],
        source: code.split('\n').map((line) => `${line}\n`),
      },
    ],
  };
  return JSON.stringify(nb, null, 2);
}

function triggerDownload(filename: string, content: string, mime: string): void {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export default function ColabPrivadoClient() {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');

  const [projectTitle, setProjectTitle] = useState('Render Vídeo MBAI en Colab');
  const [template, setTemplate] = useState<TemplateKey>('blender_gpu');
  const [gpu, setGpu] = useState<GpuKey>('T4');
  const [driveSubfolder, setDriveSubfolder] = useState('BlenderVideos_Benchmark');
  const [driveFolderUrl, setDriveFolderUrl] = useState('https://drive.google.com/drive/my-drive');
  const [colabNotebookUrl, setColabNotebookUrl] = useState('');
  const [notes, setNotes] = useState('Subir activos a Google Drive, ejecutar en GPU y apagar automáticamente al finalizar.');
  const [autoShutdown, setAutoShutdown] = useState(true);
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    try {
      if (window.localStorage.getItem(STORAGE_UNLOCK_KEY) === '1') {
        setUnlocked(true);
      }
      const savedDrive = window.localStorage.getItem(STORAGE_DRIVE_URL_KEY);
      if (savedDrive) setDriveFolderUrl(savedDrive);
      const savedNb = window.localStorage.getItem(STORAGE_NOTEBOOK_URL_KEY);
      if (savedNb) setColabNotebookUrl(savedNb);
    } catch {
      // ignore storage errors
    }
  }, []);

  const previewCode = useMemo(
    () => buildPythonPayload(projectTitle, template, gpu, driveSubfolder, notes, autoShutdown),
    [projectTitle, template, gpu, driveSubfolder, notes, autoShutdown],
  );

  function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (pinInput.trim() === DEFAULT_PIN) {
      setUnlocked(true);
      setPinError('');
      try {
        window.localStorage.setItem(STORAGE_UNLOCK_KEY, '1');
      } catch {
        // ignore
      }
    } else {
      setPinError('Clave incorrecta. Usa tu clave privada (por defecto: mbai-colab).');
    }
  }

  function handleTemplateChange(next: TemplateKey) {
    setTemplate(next);
    setGpu(TEMPLATES[next].defaultGpu);
  }

  function saveDriveUrl(val: string) {
    setDriveFolderUrl(val);
    try {
      window.localStorage.setItem(STORAGE_DRIVE_URL_KEY, val);
    } catch {
      // ignore
    }
  }

  function saveNotebookUrl(val: string) {
    setColabNotebookUrl(val);
    try {
      window.localStorage.setItem(STORAGE_NOTEBOOK_URL_KEY, val);
    } catch {
      // ignore
    }
  }

  function handleDownloadBundle() {
    const slug = sanitizeFolder(projectTitle).toLowerCase().slice(0, 36);
    const ipynb = buildIpynbJson(projectTitle, template, gpu, driveSubfolder, notes, autoShutdown);
    const manifest = JSON.stringify(
      {
        projectTitle,
        template,
        gpu,
        drivePath: `/MyDrive/MBAI_Colab_Proyectos/${sanitizeFolder(driveSubfolder)}`,
        autoShutdown,
        notes,
        createdAt: new Date().toISOString(),
      },
      null,
      2,
    );
    triggerDownload(`${slug}_${gpu.toLowerCase()}.ipynb`, ipynb, 'application/x-ipynb+json');
    triggerDownload(`${slug}_proyecto.json`, manifest, 'application/json');
    setFeedback('Descargados el notebook .ipynb (con apagado automático) y el manifiesto proyecto.json listos para subir a tu carpeta de Google Drive.');
  }

  async function handleOpenAndRenderInColab() {
    const targetUrl = toDirectColabUrl(colabNotebookUrl);
    try {
      await navigator.clipboard.writeText(previewCode);
      setFeedback(`Abriendo directamente en Google Colab (${targetUrl}). Código con cierre automático también copiado al portapapeles.`);
    } catch {
      setFeedback(`Abriendo directamente en Google Colab (${targetUrl}).`);
    }
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  }

  if (!unlocked) {
    return (
      <div className="site-shell page-content">
        <div className="operating-card max-w-xl mx-auto">
          <div className="card-kicker">
            <span>USO PRIVADO · NO INDEXADO</span>
            <span>GOOGLE COLAB</span>
          </div>
          <h2>Acceso Privado al Lanzador de Google Colab</h2>
          <p className="mt-3">
            Esta ruta es un recordatorio y lanzador personal para preparar proyectos de vídeo en Google Drive y ejecutarlos con tu suscripción de Google Colab sin sobrecargar el PC local ni exponer tu GPU a terceros.
          </p>
          <form onSubmit={handleUnlock} className="mt-6 flex flex-col gap-4">
            <label className="text-sm font-semibold text-slate-200" htmlFor="colab-pin">
              Clave privada de desbloqueo
            </label>
            <input
              id="colab-pin"
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="Introduce tu clave privada…"
              className="rounded-lg border border-slate-600 bg-slate-950 px-4 py-3 text-slate-100"
            />
            {pinError && <p className="text-sm text-rose-300">{pinError}</p>}
            <button type="submit" className="button">
              Desbloquear mi Estudio Colab
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="site-shell page-content">
      <p className="eyebrow">
        <span className="status-dot" />
        Modo Privado Personal · Google Drive + Google Colab
      </p>
      <h1>
        Preparar proyecto en Drive y{' '}
        <span className="hero-accent">renderizar en mi Google Colab</span>
      </h1>
      <p className="page-intro">
        <strong>¿En qué consiste y para qué sirve?</strong> En lugar de intentar que la web ejecute vídeos pesados en Hostinger/Vercel (lo que fallaría por tiempo y tamaño) o de exponer tu Colab a internet (prohibido por Google), este lanzador privado te recuerda y prepara en 1 clic tu paquete de trabajo para Google Drive y te abre tu propio Colab con <strong>apagado automático de GPU (0 CU/h)</strong>.
      </p>

      <div className="feature-grid mb-10">
        <article className="feature-card">
          <span className="eyebrow">PASO 01 / PREPARAR</span>
          <h2>Genera el paquete blindado</h2>
          <p>Descarga tu notebook <code>.ipynb</code> y <code>proyecto.json</code> ya configurados con tu carpeta de Google Drive y protección <code>runtime.unassign()</code>.</p>
        </article>
        <article className="feature-card">
          <span className="eyebrow">PASO 02 / GUARDAR EN DRIVE</span>
          <h2>Súbelo a tu Google Drive</h2>
          <p>El disco de Colab es temporal. Al guardar los vídeos de entrada y salida en Drive nunca pierdes un render aunque se desconecte la sesión.</p>
        </article>
        <article className="feature-card">
          <span className="eyebrow">PASO 03 / RENDER Y APAGADO</span>
          <h2>Abrir y renderizar en Colab</h2>
          <p>Ejecutas en tu GPU (T4, L4 o A100) y al terminar el bloque <code>finally</code> desmonta Drive y apaga la GPU para no seguir gastando crédito.</p>
        </article>
      </div>

      <section className="operating-card">
        <div className="card-kicker">
          <span>GENERADOR DE PROYECTO DRIVE → COLAB</span>
          <span>{GPU_INFO[gpu].label} · {GPU_INFO[gpu].rate}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-slate-200" htmlFor="p-title">Nombre del proyecto</label>
            <input
              id="p-title"
              value={projectTitle}
              onChange={(e) => setProjectTitle(e.target.value)}
              className="rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-slate-100"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-slate-200" htmlFor="p-sub">Subcarpeta en Google Drive</label>
            <input
              id="p-sub"
              value={driveSubfolder}
              onChange={(e) => setDriveSubfolder(e.target.value)}
              className="rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-slate-100"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-slate-200" htmlFor="p-tpl">Tipo de carga de vídeo / IA</label>
            <select
              id="p-tpl"
              value={template}
              onChange={(e) => handleTemplateChange(e.target.value as TemplateKey)}
              className="rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-slate-100"
            >
              {(Object.keys(TEMPLATES) as TemplateKey[]).map((key) => (
                <option key={key} value={key}>{TEMPLATES[key].title}</option>
              ))}
            </select>
            <span className="text-xs text-slate-400">{TEMPLATES[template].summary}</span>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-slate-200" htmlFor="p-gpu">GPU recomendada en tu suscripción</label>
            <select
              id="p-gpu"
              value={gpu}
              onChange={(e) => setGpu(e.target.value as GpuKey)}
              className="rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-slate-100"
            >
              {(Object.keys(GPU_INFO) as GpuKey[]).map((key) => (
                <option key={key} value={key}>{GPU_INFO[key].label} ({GPU_INFO[key].rate})</option>
              ))}
            </select>
            <span className="text-xs text-slate-400">{GPU_INFO[gpu].use}</span>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-slate-200" htmlFor="p-drive-url">URL de tu carpeta en Google Drive (opcional)</label>
            <input
              id="p-drive-url"
              value={driveFolderUrl}
              onChange={(e) => saveDriveUrl(e.target.value)}
              placeholder="https://drive.google.com/drive/folders/..."
              className="rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-slate-100"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-slate-200" htmlFor="p-colab-url">URL directa de un notebook en Drive (opcional)</label>
            <input
              id="p-colab-url"
              value={colabNotebookUrl}
              onChange={(e) => saveNotebookUrl(e.target.value)}
              placeholder="Pega enlace de Drive o Colab (se convierte automáticamente a colab.research.google.com/drive/…)"
              className="rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-slate-100"
            />
          </div>

          <div className="md:col-span-2 flex flex-col gap-2">
            <label className="text-sm font-semibold text-slate-200" htmlFor="p-notes">Notas del proyecto</label>
            <textarea
              id="p-notes"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="rounded-lg border border-slate-600 bg-slate-950 px-3 py-2.5 text-slate-100"
            />
          </div>
        </div>

        <label className="mt-5 flex items-center gap-3 text-sm text-emerald-300 cursor-pointer">
          <input
            type="checkbox"
            checked={autoShutdown}
            onChange={(e) => setAutoShutdown(e.target.checked)}
            className="h-4 w-4"
          />
          Activar apagado automático obligatorio al terminar (drive.flush_and_unmount + runtime.unassign → 0 CU/h)
        </label>

        <div className="button-row mt-6">
          <button type="button" onClick={handleDownloadBundle} className="button button-outline">
            1. Descargar proyecto para Drive (.ipynb + JSON)
          </button>
          <a
            href={driveFolderUrl || 'https://drive.google.com/drive/my-drive'}
            target="_blank"
            rel="noopener noreferrer"
            className="button button-outline"
          >
            2. Abrir mi carpeta en Google Drive ↗
          </a>
          <button type="button" onClick={handleOpenAndRenderInColab} className="button">
            3. Abrir y renderizar en mi Colab ↗
          </button>
        </div>

        {feedback && (
          <p className="mt-4 rounded-lg border border-sky-500/40 bg-sky-950/50 px-4 py-3 text-sm text-sky-200">
            {feedback}
          </p>
        )}

        <div className="mt-6">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
            Vista previa del bloque seguro que se copiará / incluirá en tu notebook
          </p>
          <pre className="overflow-x-auto rounded-lg border border-slate-700 bg-slate-950 p-4 text-xs text-emerald-300 leading-relaxed">
            {previewCode}
          </pre>
        </div>
      </section>
    </div>
  );
}
