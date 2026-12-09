
'use client'

import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import {
  ArrowLeft,
  CalendarDays,
  FolderKanban,
  MapPin,
  Pencil,
  Trash2,
  Save,
  X,
  Loader2,
  Sun,
  Wind,
} from 'lucide-react'

type Project = {
  id: string
  project_name: string
  location: string | null
  assessment_type: string | null
  created_at: string
}

export default function ProjectDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const supabase = createClient()

  const projectId = params.id as string

  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [type, setType] = useState('Solar + Wind')

  const loadProject = useCallback(async () => {
    setLoading(true)
    setError('')

    const { data: { user }, error: authError } =
      await supabase.auth.getUser()

    if (authError || !user) {
      setError('Please sign in to view this project.')
      setLoading(false)
      return
    }

    const { data, error: fetchError } = await supabase
      .from('projects')
      .select('id, project_name, location, assessment_type, created_at')
      .eq('id', projectId)
      .eq('user_id', user.id)
      .single()

    if (fetchError || !data) {
      setError(
        fetchError?.code === 'PGRST116'
          ? 'Project not found or you do not have access to it.'
          : fetchError?.message || 'Unable to load project.',
      )
      setLoading(false)
      return
    }

    setProject(data)
    setName(data.project_name)
    setLocation(data.location || '')
    setType(data.assessment_type || 'Solar + Wind')
    setLoading(false)
  }, [projectId, supabase])

  useEffect(() => {
    loadProject()
  }, [loadProject])

  async function saveChanges(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!project || !name.trim()) return

    setSaving(true)
    setError('')

    const { data: { user }, error: authError } =
      await supabase.auth.getUser()

    if (authError || !user) {
      setError('Please sign in again.')
      setSaving(false)
      return
    }

    const { error: updateError } = await supabase
      .from('projects')
      .update({
        project_name: name.trim(),
        location: location.trim() || 'Location not specified',
        assessment_type: type,
        updated_at: new Date().toISOString(),
      })
      .eq('id', project.id)
      .eq('user_id', user.id)

    if (updateError) {
      setError(updateError.message)
      setSaving(false)
      return
    }

    setEditing(false)
    setSaving(false)
    await loadProject()
  }

  async function deleteProject() {
    if (!project) return

    if (!window.confirm(`Delete "${project.project_name}"?`)) return

    const { data: { user }, error: authError } =
      await supabase.auth.getUser()

    if (authError || !user) {
      setError('Please sign in again.')
      return
    }

    const { error: deleteError } = await supabase
      .from('projects')
      .delete()
      .eq('id', project.id)
      .eq('user_id', user.id)

    if (deleteError) {
      setError(deleteError.message)
      return
    }

    router.push('/saved-projects')
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-20 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
        Loading project...
      </div>
    )
  }

  if (error && !project) {
    return (
      <div className="space-y-4">
        <Link
          href="/saved-projects"
          className="inline-flex items-center gap-2 text-sm text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to Saved Projects
        </Link>

        <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          {error}
        </p>
      </div>
    )
  }

  if (!project) return null

  return (
    <div className="flex flex-col gap-6">

      <Link
        href="/saved-projects"
        className="inline-flex w-fit items-center gap-2 text-sm text-muted-foreground hover:text-primary"
      >
        <ArrowLeft className="size-4" />
        Back to Saved Projects
      </Link>

      <div className="rounded-xl border border-border bg-card p-6 sm:p-8">

        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

          <div className="flex items-start gap-3">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <FolderKanban className="size-6" />
            </span>

            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                SVAI Project Details
              </p>

              <h1 className="mt-1 text-2xl font-semibold">
                {project.project_name}
              </h1>

              <p className="mt-1 text-sm text-muted-foreground">
                Project information and assessment workspace
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setEditing(!editing)}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm hover:bg-muted"
            >
              {editing
                ? <X className="size-4" />
                : <Pencil className="size-4" />
              }
              {editing ? 'Cancel edit' : 'Edit'}
            </button>

            <button
              onClick={deleteProject}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-destructive/30 px-3 text-sm text-destructive hover:bg-destructive/10"
            >
              <Trash2 className="size-4" />
              Delete
            </button>
          </div>

        </div>

        {error && (
          <p className="mt-4 rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
            {error}
          </p>
        )}

        {editing ? (
          <form
            onSubmit={saveChanges}
            className="mt-8 grid gap-4 sm:grid-cols-2"
          >
            <label className="flex flex-col gap-2 text-sm">
              Project name
              <input
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-10 rounded-lg border border-border bg-background px-3"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm">
              Location
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="City, state"
                className="h-10 rounded-lg border border-border bg-background px-3"
              />
            </label>

            <label className="flex flex-col gap-2 text-sm sm:col-span-2">
              Assessment type
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="h-10 rounded-lg border border-border bg-background px-3"
              >
                <option>Solar + Wind</option>
                <option>Solar</option>
                <option>Wind</option>
                <option>Custom data</option>
              </select>
            </label>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50 sm:col-span-2 sm:w-fit"
            >
              <Save className="size-4" />
              {saving ? 'Saving...' : 'Save changes'}
            </button>
          </form>
        ) : (
          <div className="mt-8 grid gap-4 sm:grid-cols-2">

            <div className="rounded-lg border border-border p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="size-4" />
                Location
              </div>

              <p className="mt-2 font-medium">
                {project.location || 'Location not specified'}
              </p>
            </div>

            <div className="rounded-lg border border-border p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <FolderKanban className="size-4" />
                Assessment type
              </div>

              <p className="mt-2 font-medium">
                {project.assessment_type || 'Solar + Wind'}
              </p>
            </div>

            <div className="rounded-lg border border-border p-4 sm:col-span-2">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <CalendarDays className="size-4" />
                Created on
              </div>

              <p className="mt-2 font-medium">
                {new Date(project.created_at).toLocaleDateString()}
              </p>
            </div>

          </div>
        )}

      </div>

      <div className="rounded-xl border border-border bg-card p-6">

        <h2 className="text-lg font-semibold">
          Continue your assessment
        </h2>

        <p className="mt-1 text-sm text-muted-foreground">
          Continue exploring the renewable energy potential of your selected site.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">

          <Link
            href="/site-selection"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
          >
            <MapPin className="size-4" />
            Continue to Site Selection
          </Link>

          {(project.assessment_type === 'Solar' ||
            project.assessment_type === 'Solar + Wind') && (
            <span className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
              <Sun className="size-4 text-amber-500" />
              Solar assessment
            </span>
          )}

          {(project.assessment_type === 'Wind' ||
            project.assessment_type === 'Solar + Wind') && (
            <span className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm">
              <Wind className="size-4 text-sky-500" />
              Wind assessment
            </span>
          )}

        </div>
      </div>

    </div>
  )
}
