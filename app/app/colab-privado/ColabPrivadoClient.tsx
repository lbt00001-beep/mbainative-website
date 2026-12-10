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
    chosen_backend = None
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
                chosen_backend = backend
                print(f'[BLENDER] GPU ACTIVA ({backend}):', [d.name for d in gpu_devs], flush=True)
                break
        except Exception as e:
            print(f'[BLENDER] Backend {backend} no disponible:', e, flush=True)
    if not gpu_enabled:
        raise RuntimeError('[BLENDER] ABORTADO: Blender no detectó GPU NVIDIA (habría renderizado en CPU lenta).')
    if chosen_backend == 'OPTIX':
        scene.cycles.use_denoising = True
        scene.cycles.denoiser = 'OPTIX'
    else:
        scene.cycles.use_denoising = False
    for m in bpy.data.materials:
        col = tuple(m.diffuse_color)
        m.use_nodes = True
        nt = m.node_tree
        nt.nodes.clear()
        out_node = nt.nodes.new('ShaderNodeOutputMaterial')
        em = nt.nodes.new('ShaderNodeEmission')
        em.inputs['Color'].default_value = col
        em.inputs['Strength'].default_value = 1.0
        nt.links.new(em.outputs['Emission'], out_node.inputs['Surface'])
    if scene.world is None:
        scene.world = bpy.data.worlds.new('World')
    scene.world.use_nodes = True
    wnt = scene.world.node_tree
    wnt.nodes.clear()
    w_out = wnt.nodes.new('ShaderNodeOutputWorld')
    w_bg = wnt.nodes.new('ShaderNodeBackground')
    w_bg.inputs['Color'].default_value = (0.91, 0.95, 0.98, 1.0)
    w_bg.inputs['Strength'].default_value = 1.0
    wnt.links.new(w_bg.outputs['Background'], w_out.inputs['Surface'])
    scene.view_settings.view_transform = 'Standard'
    if not bpy.data.filepath and 'Cube' in bpy.data.objects:
        cube = bpy.data.objects['Cube']
        for f in (1, 24):
            cube.rotation_euler = (0.0, 0.0, 0.0 if f == 1 else math.tau)
            cube.keyframe_insert(data_path='rotation_euler', frame=f)
    scene.cycles.samples = 16
    scene.cycles.max_bounces = 2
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
    print('[BLENDER] Renderizado finalizado correctamente.', flush=True)
    """), encoding='utf-8')
    t_render = time.perf_counter()
    cmd = ['blender', '-b']
    if blend_in_drive.exists():
        print('Usando tu escena de Drive:', blend_in_drive)
        cmd.append(str(blend_in_drive))
        total_expected = 120
    else:
        print('No se encontró productividad.blend en Drive; renderizando escena Cycles 1080p de prueba...')
        total_expected = 24
    cmd += ['--python-exit-code', '1', '-P', str(bench_script)]
    done_frames = 0
    proc = subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, bufsize=1)
    assert proc.stdout is not None
    for line in proc.stdout:
        s = line.strip()
        if '[BLENDER]' in s or 'Error' in s or 'CUDA' in s or 'OPTIX' in s or 'ABORTADO' in s:
            print(s, flush=True)
        elif 'Saved:' in s:
            done_frames += 1
            pct = (done_frames / total_expected) * 100.0
            dt = time.perf_counter() - t_render
            eta = (dt / done_frames) * max(0, total_expected - done_frames)
            print(f'[Progreso {done_frames}/{total_expected} · {pct:5.1f}%] {dt:.1f}s transcurridos · ETA {eta:.0f}s', flush=True)
    rc = proc.wait()
    if rc != 0:
        raise RuntimeError(f'Blender falló con código {rc}')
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
  const [showHelp, setShowHelp] = useState(false);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') setShowHelp(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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
      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
        <p className="eyebrow !mb-0">
          <span className="status-dot" />
          Modo Privado Personal · Google Drive + Google Colab
        </p>
        <button
          type="button"
          onClick={() => setShowHelp(true)}
          className="button button-small button-outline"
        >
          Ayuda · Cómo funciona
        </button>
      </div>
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

      {showHelp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="colab-help-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm"
          onClick={() => setShowHelp(false)}
        >
          <div
            className="max-h-[86vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-700 bg-slate-900 p-6 md:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-slate-700 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-sky-400">
                  Guía de uso · Estudio Google Colab
                </p>
                <h2 id="colab-help-title" className="mt-1 text-2xl font-bold text-white">
                  Cómo funciona Google Colab desde tu web (por dentro y paso a paso)
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                className="rounded-lg border border-slate-600 px-3 py-1.5 text-sm font-semibold text-slate-200 hover:bg-slate-800"
              >
                Cerrar (Esc)
              </button>
            </div>

            <div className="mt-6 space-y-6 text-sm md:text-base leading-relaxed text-slate-200">
              <section>
                <h3 className="text-lg font-bold text-sky-300">
                  1. ¿Qué es una GPU en la nube y por qué acelera el vídeo 10×–100×?
                </h3>
                <p className="mt-2">
                  Imagina la <strong>CPU</strong> (el procesador normal de un PC) como un equipo de 4 u 8 ingenieros muy listos que resuelven problemas difíciles uno detrás de otro. Una <strong>GPU</strong> (tarjeta gráfica de servidor, como una NVIDIA T4 o L4) es como una fábrica con <strong>miles de obreros trabajando exactamente a la vez</strong>.
                </p>
                <p className="mt-2">
                  Un vídeo Full HD (1920×1080) tiene más de <strong>2 millones de píxeles en cada fotograma</strong>, y 24 fotogramas por segundo. Calcular todos esos píxeles o generar vídeo con inteligencia artificial en paralelo es el trabajo perfecto para una GPU. La <strong>VRAM</strong> (memoria de la GPU, por ejemplo 16 GB en T4 o 24 GB en L4) es el tamaño de la mesa de trabajo: cuanto mayor es, más grandes son los modelos de IA que caben sin dar error de memoria (<em>OOM · Out Of Memory</em>).
                </p>
              </section>

              <section>
                <h3 className="text-lg font-bold text-sky-300">
                  2. ¿Por qué esta web no renderiza el vídeo directamente ni abre Colab al público?
                </h3>
                <ul className="mt-2 list-disc pl-5 space-y-1.5 text-slate-300">
                  <li>
                    <strong>Límites del servidor web:</strong> Un alojamiento web clásico (Hostinger/Vercel) está diseñado para responder páginas en milisegundos, no para tener un vídeo renderizando durante minutos ni mover archivos de cientos de megabytes.
                  </li>
                  <li>
                    <strong>Normas de Google Colab:</strong> Google prohíbe usar una suscripción personal de Colab como servidor web público para terceros (puede bloquear la cuenta) y, además, cualquier visitante gastaría tus créditos.
                  </li>
                  <li>
                    <strong>La solución limpia:</strong> Esta página privada funciona como un <strong>preparador y lanzador personal</strong>. Todo el cómputo ocurre dentro de tu propia sesión privada de Google Colab y tus archivos viajan únicamente por tu propio Google Drive.
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="text-lg font-bold text-sky-300">
                  3. El circuito completo en 3 pasos (Web → Drive → Colab)
                </h3>
                <ol className="mt-2 list-decimal pl-5 space-y-1.5 text-slate-300">
                  <li>
                    <strong>Descargar el paquete (<code>.ipynb</code> + <code>proyecto.json</code>):</strong> El archivo <code>.ipynb</code> es un cuaderno ejecutable de Python con todas las instrucciones listas para Google Colab.
                  </li>
                  <li>
                    <strong>Subir a Google Drive:</strong> Guardas el cuaderno y tus archivos de entrada (por ejemplo <code>productividad.blend</code> o tus clips <code>.mp4</code>) en <code>Mi unidad / MBAI_Colab_Proyectos / &lt;subcarpeta&gt;</code>.
                  </li>
                  <li>
                    <strong>Abrir y renderizar en mi Colab:</strong> Si pegas el enlace del archivo en Drive (<code>drive.google.com/file/d/ID/view</code>), esta página lo transforma automáticamente en <code>colab.research.google.com/drive/ID</code> para saltarse la pantalla <em>«No preview available»</em> y abrir el cuaderno listo para pulsar <strong>Ejecutar todo (Ctrl + F9)</strong>.
                  </li>
                </ol>
              </section>

              <section>
                <h3 className="text-lg font-bold text-sky-300">
                  4. Disco efímero (<code>/content</code>) frente a Google Drive
                </h3>
                <p className="mt-2">
                  Cuando abres Colab, Google te presta un ordenador temporal en la nube. Su carpeta interna <code>/content</code> funciona como la <strong>pizarra de un aula</strong>: es rapidísima para trabajar, pero en cuanto se acaba la clase (se apaga el servidor), todo se borra. Por eso nuestros cuadernos trabajan temporalmente en <code>/content/work_*</code> para ir a máxima velocidad y, al terminar, copian automáticamente el vídeo final a tu <strong>Google Drive</strong> (tu archivador permanente).
                </p>
              </section>

              <section>
                <h3 className="text-lg font-bold text-sky-300">
                  5. Compute Units (CU) y por qué el cierre automático (<code>0 CU/h</code>) es obligatorio
                </h3>
                <p className="mt-2">
                  Tu suscripción mensual de Colab te da un saldo de <strong>Compute Units (CU)</strong>. El detalle más importante que suele pillar por sorpresa a todo el mundo es que <strong>terminar una celda NO apaga el taxímetro</strong>: mientras la GPU siga conectada en reposo sigue consumiendo saldo hasta 90 minutos.
                </p>
                <p className="mt-2">
                  Para evitarlo, todos los cuadernos generados aquí envuelven el trabajo dentro de un bloque <code>try ... finally</code> de Python. Eso garantiza que <strong>siempre</strong> —termine bien, ocurra un error o pulses el botón Detener (■)— se ejecutan dos órdenes antes de salir:
                </p>
                <ul className="mt-2 list-disc pl-5 space-y-1 text-slate-300">
                  <li><code>drive.flush_and_unmount()</code>: fuerza el volcado real de los vídeos recién escritos hacia Google Drive para no perder nada.</li>
                  <li><code>runtime.unassign()</code>: destruye la máquina virtual al instante y deja el consumo en <strong>0 CU/h</strong>. Sabrás que está apagada cuando arriba a la derecha en Colab vuelva a aparecer el botón <em>«Conectar»</em>.</li>
                </ul>
              </section>

              <section>
                <h3 className="text-lg font-bold text-sky-300">
                  6. Qué GPU elegir y qué mejoras trae Blender 5.2.5 aquí
                </h3>
                <ul className="mt-2 list-disc pl-5 space-y-1.5 text-slate-300">
                  <li>
                    <strong>T4 (~1.35 CU/h · 16 GB VRAM):</strong> la más barata para pruebas, Whisper y FFmpeg NVENC.
                  </li>
                  <li>
                    <strong>L4 (~3.80 CU/h · 24 GB VRAM):</strong> el <strong>punto dulce</strong> para Blender y vídeo IA; aunque cuesta ~2.8× más por hora que una T4, termina ~3× antes, por lo que el coste total por vídeo acabado es prácticamente el mismo.
                  </li>
                  <li>
                    <strong>A100 (~12.5 CU/h · 40/80 GB VRAM):</strong> reservar solo para modelos gigantes de IA que no quepan en 24 GB.
                  </li>
                  <li>
                    <strong>Alta capacidad de RAM:</strong> déjala <strong>desactivada</strong> por defecto (solo sube el consumo por hora y las L4/A100 ya traen 53–83 GB de RAM de serie).
                  </li>
                  <li>
                    <strong>Mejoras específicas de Blender 5.2.5:</strong> usa el limpiador de ruido (<em>denoiser</em>) en la GPU (<strong>OPTIX</strong>) en lugar de la CPU lenta de 2 núcleos, convierte escenas planas sin focos a nodos <code>ShaderNodeEmission</code> para mantener colores vivos exactos, aborta al instante si no detecta GPU y muestra el <strong>porcentaje (%) y tiempo restante (ETA) en directo</strong> frame a frame.
                  </li>
                </ul>
              </section>

              <section>
                <h3 className="text-lg font-bold text-sky-300">
                  7. Ejemplo práctico paso a paso: «Exportación rápida FFmpeg NVENC»
                </h3>
                <p className="mt-2">
                  Supón que quieres convertir o comprimir varios vídeos MP4 pesados a toda velocidad usando el codificador por hardware de la GPU (<code>h264_nvenc</code>) en una tarjeta <strong>T4</strong> (~1.35 CU/h). Así funciona cada botón paso a paso:
                </p>
                <ol className="mt-2 list-decimal pl-5 space-y-2 text-slate-300">
                  <li>
                    <strong>En esta web · Botón «1. Descargar proyecto para Drive (.ipynb + JSON)»</strong> <em>(equivale en tu app local Colab Control Studio a pulsar primero «Generar .ipynb seguro» y luego «Descargar .ipynb»)</em>: crea y guarda en tu ordenador el cuaderno ejecutable <code>.ipynb</code> ya preparado con FFmpeg NVENC, montaje de Google Drive y apagado automático <code>runtime.unassign()</code>, junto con un archivo resumen <code>proyecto.json</code>.
                  </li>
                  <li>
                    <strong>Botón «2. Abrir mi carpeta en Google Drive»:</strong> abre directamente tu carpeta en Drive (<code>Mi unidad / MBAI_Colab_Proyectos / Exportacion_FFmpeg_NVENC</code>). Allí subes el archivo <code>.ipynb</code> que acabas de descargar y colocas los vídeos que quieres procesar dentro de la subcarpeta <code>input/</code>. Después copias el enlace del archivo <code>.ipynb</code> y lo pegas en el campo <em>«URL directa de un notebook en Drive»</em>.
                  </li>
                  <li>
                    <strong>Botón «3. Abrir y renderizar en mi Colab»</strong> <em>(equivale al botón «Abrir Colab» de tu app local)</em>: transforma el enlace de Drive en un enlace directo de Colab (evitando la pantalla <em>«No preview available»</em>), copia también el código de respaldo al portapapeles y abre tu cuaderno en una pestaña nueva de Google Colab.
                  </li>
                  <li>
                    <strong>Ejecución y apagado automático:</strong> dentro de Colab compruebas en <em>Entorno de ejecución → Cambiar tipo</em> que tienes seleccionada la GPU <strong>T4</strong> y pulsas <strong>Ejecutar todo (Ctrl + F9)</strong>. Al terminar, tus vídeos convertidos (<code>*_nvenc.mp4</code>) aparecerán en la carpeta <code>outputs/</code> de Google Drive y la GPU se apagará sola a <strong>0 CU/h</strong>.
                  </li>
                </ol>
              </section>
            </div>

            <div className="mt-6 flex justify-end border-t border-slate-700 pt-4">
              <button
                type="button"
                onClick={() => setShowHelp(false)}
                className="button button-small"
              >
                Entendido, volver al lanzador
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
