import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'

export const Route = createFileRoute('/')({ component: App })

export default function App() {
  const [mode, setMode] = useState<'local' | 's3'>('local')
  const [s3Mode, setS3Mode] = useState<'upload' | 'existing'>('upload')

  const [files, setFiles] = useState<File[]>([])
  const [s3Keys, setS3Keys] = useState('')
  const [uploadedKeys, setUploadedKeys] = useState<string[]>([])

  const [patients, setPatients] = useState<any[]>([])
  const [observations, setObservations] = useState<any[]>([])
  const [selectedPatient, setSelectedPatient] = useState<any>(null)

  const [loading, setLoading] = useState(false)

  const [uploading, setUploading] = useState(false)

  function handleFile(e: any) {
    setFiles(Array.from(e.target.files))
  }

  async function uploadToS3() {
    setUploading(true)
    const fd = new FormData()
    files.forEach((f) => fd.append('files', f))

    const res = await fetch('http://localhost:8000/upload-to-s3', {
      method: 'POST',
      body: fd,
    })

    const data = await res.json()
    setUploadedKeys(data.keys || [])
    setUploading(false)
  }

  async function processData() {
    setLoading(true)

    let res

    if (mode === 'local') {
      const fd = new FormData()
      files.forEach((f) => fd.append('files', f))

      res = await fetch('http://localhost:8000/upload', {
        method: 'POST',
        body: fd,
      })
    } else {
      let keys: string[] = []

      if (s3Mode === 'upload') {
        keys = uploadedKeys
      } else {
        keys = s3Keys.split('\n').filter(Boolean)
      }

      res = await fetch('http://localhost:8000/upload-s3', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(keys),
      })
    }

    const data = await res.json()

    setPatients(data.patients)
    setObservations(data.observations)
    setSelectedPatient(null)

    setLoading(false)
  }

  const obsByPatient: any = {}
  observations.forEach((o: any) => {
    if (!obsByPatient[o.patientId]) obsByPatient[o.patientId] = []
    obsByPatient[o.patientId].push(o)
  })

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800">
      {/* left side part */}
      <div className="w-1/3 bg-white border-r p-5 flex flex-col">
        <h2 className="text-xl font-semibold mb-4">FHIR Viewer</h2>

        {/* multiple mode - local or s3 */}
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => setMode('local')}
            className={`px-3 py-1 rounded-lg text-sm ${
              mode === 'local' ? 'bg-blue-600 text-white' : 'bg-gray-200'
            }`}
          >
            Local
          </button>

          <button
            onClick={() => setMode('s3')}
            className={`px-3 py-1 rounded-lg text-sm ${
              mode === 's3' ? 'bg-blue-600 text-white' : 'bg-gray-200'
            }`}
          >
            S3
          </button>
        </div>

        {/* local mode */}
        {mode === 'local' && (
          <div className="mb-4">
            <input
              type="file"
              multiple
              onChange={handleFile}
              className="block w-full text-sm text-gray-600
                file:mr-4 file:py-2 file:px-4
                file:rounded-lg file:border-0
                file:bg-blue-50 file:text-blue-600
                hover:file:bg-blue-100"
            />
            <p className="text-xs mt-1 text-gray-500">
              {files.length} files selected
            </p>
          </div>
        )}

        {/* s3 mode */}
        {mode === 's3' && (
          <div className="mb-4">
            {/* SUB MODE */}
            <div className="flex gap-2 mb-3">
              <button
                onClick={() => setS3Mode('upload')}
                className={`px-2 py-1 rounded text-sm ${
                  s3Mode === 'upload'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200'
                }`}
              >
                Upload
              </button>

              <button
                onClick={() => setS3Mode('existing')}
                className={`px-2 py-1 rounded text-sm ${
                  s3Mode === 'existing'
                    ? 'bg-green-600 text-white'
                    : 'bg-gray-200'
                }`}
              >
                Existing
              </button>
            </div>

            {/* Upload */}
            {s3Mode === 'upload' && (
              <>
                <input
                  type="file"
                  multiple
                  onChange={handleFile}
                  className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-600 hover:file:bg-blue-100 mb-1"
                />

                <button
                  onClick={uploadToS3}
                  disabled={uploading}
                  className="w-full mb-2 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-green-300"
                >
                  {uploading ? 'Uploading...' : 'Upload to S3'}
                </button>

                <div className="text-xs text-gray-500 max-h-20 overflow-y-auto">
                  {uploadedKeys.map((k) => (
                    <>
                      <div key={k}>{k}</div>
                    </>
                  ))}
                </div>
              </>
            )}

            {/* Existing */}
            {s3Mode === 'existing' && (
              <textarea
                value={s3Keys}
                onChange={(e) => setS3Keys(e.target.value)}
                className="w-full h-28 p-2 border rounded-lg text-sm"
                placeholder="Enter S3 keys (one per line)"
              />
            )}
          </div>
        )}

        <button
          onClick={processData}
          // disabled={loading}
          disabled={loading || uploading}
          // className="w-full py-2 mb-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400"
          className="w-full py-2 mb-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-300"
        >
          {loading ? 'Processing...' : 'Process'}
        </button>

        {/* list for patients */}
        <div className="flex-1 overflow-y-auto space-y-2">
          {patients.map((p) => (
            <div
              key={p.id}
              onClick={() => setSelectedPatient(p)}
              className={`p-3 rounded-xl border cursor-pointer transition ${
                selectedPatient?.id === p.id
                  ? 'bg-blue-50 border-blue-400'
                  : 'hover:bg-gray-100'
              }`}
            >
              <p className="font-medium">{p.name || 'Unnamed'}</p>
              <p className="text-sm text-gray-500">{p.gender}</p>
            </div>
          ))}
        </div>
      </div>

      {/* rght side part*/}
      <div className="w-2/3 p-6 overflow-y-auto">
        {selectedPatient ? (
          <>
            <h2 className="text-2xl font-bold mb-1">{selectedPatient.name}</h2>

            <p className="text-gray-500 mb-6">
              {selectedPatient.gender} • {selectedPatient.birthDate}
            </p>

            <h3 className="text-lg font-semibold mb-3">Observations</h3>

            <div className="grid gap-3">
              {(obsByPatient[selectedPatient.id] || []).map((o: any) => (
                <div
                  key={o.id}
                  className="p-4 bg-white border rounded-xl shadow-sm"
                >
                  <p className="font-medium">{o.type}</p>

                  <p className="text-lg font-semibold text-blue-600">
                    {o.value ?? '-'} {o.unit ?? ''}
                  </p>

                  <p className="text-xs text-gray-400 mt-1">{o.date}</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400">
            Select a patient
          </div>
        )}
      </div>
    </div>
  )
}
