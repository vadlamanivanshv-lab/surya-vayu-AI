
'use client'

import Link from 'next/link'
import { useCallback, useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import {
  FolderKanban,
  Plus,
  Search,
  Trash2,
  MapPin,
  CalendarDays,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

type Project = {
  id: string
  name: string
  location: string
  type: string
  createdAt: string
}

export function SavedProjectsPage() {
  const supabase = createClient()

  const [projects, setProjects] = useState<Project[]>([])
  const [ready, setReady] = useState(false)
  const [query, setQuery] = useState('')
  const [name, setName] = useState('')
  const [location, setLocation] = useState('')
  const [type, setType] = useState('Solar + Wind')
  const [showForm, setShowForm] = useState(false)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const loadProjects = useCallback(async () => {
    setReady(false)
    setError('')

    const { data: { user }, error: authError } =
      await supabase.auth.getUser()

    if (authError || !user) {
      setError('Please sign in to view your saved projects.')
      setReady(true)
      return
    }

    const { data, error: fetchError } = await supabase
      .from('projects')
      .select('id, project_name, location, assessment_type, created_at')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })

    if (fetchError) {
      setError(fetchError.message)
      setReady(true)
      return
    }

    setProjects(
      (data ?? []).map((item) => ({
        id: item.id,
        name: item.project_name,
        location: item.location || 'Location not specified',
        type: item.assessment_type || 'Solar + Wind',
        createdAt: item.created_at,
      })),
    )

    setReady(true)
  }, [supabase])

  useEffect(() => {
    loadProjects()
  }, [loadProjects])

  async function addProject(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()

    if (!name.trim()) return

    setSaving(true)
    setError('')

    const { data: { user }, error: authError } =
      await supabase.auth.getUser()

    if (authError || !user) {
      setError('Your session has expired. Please sign in again.')
      setSaving(false)
      return
    }

    const { error: insertError } = await supabase
      .from('projects')
      .insert({
        user_id: user.id,
        project_name: name.trim(),
        location: location.trim() || 'Location not specified',
        assessment_type: type,
      })

    if (insertError) {
      setError(insertError.message)
      setSaving(false)
      return
    }

    setName('')
    setLocation('')
    setType('Solar + Wind')
    setShowForm(false)
    setSaving(false)

    await loadProjects()
  }

  async function deleteProject(project: Project) {
    const confirmed = window.confirm(
      `Delete "${project.name}"?`,
    )

    if (!confirmed) return

    setError('')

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

    setProjects((current) =>
      current.filter((item) => item.id !== project.id),
    )
  }

  const filtered = projects.filter((project) =>
    `${project.name} ${project.location} ${project.type}`
      .toLowerCase()
      .includes(query.toLowerCase()),
  )

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">
            Your project workspace
          </h2>
          <p className="text-sm text-muted-foreground">
            Save and organize your site assessments.
          </p>
        </div>

        <button
          onClick={() => setShowForm((value) => !value)}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground"
        >
          <Plus className="size-4" />
          New project
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={addProject}
          className="grid gap-3 rounded-xl border border-border bg-card p-5 sm:grid-cols-2"
        >
          <label className="flex flex-col gap-1.5 text-sm">
            Project name
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter project name"
              className="h-10 rounded-lg border border-border bg-background px-3"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm">
            Location
            <input
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="City, state"
              className="h-10 rounded-lg border border-border bg-background px-3"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-sm sm:col-span-2">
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

          <div className="flex gap-2 sm:col-span-2">
            <button
              type="submit"
              disabled={saving}
              className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
            >
              {saving ? 'Saving...' : 'Save project'}
            </button>

            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="h-10 rounded-lg border border-border px-4 text-sm"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {error && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search projects..."
          className="h-10 w-full rounded-lg border border-border bg-card pl-9 pr-3 text-sm sm:max-w-sm"
        />
      </div>

      {!ready ? (
        <p className="text-sm text-muted-foreground">
          Loading saved projects...
        </p>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-14 text-center">
          <span className="flex size-12 items-center justify-center rounded-xl bg-muted">
            <FolderKanban className="size-6 text-muted-foreground" />
          </span>

          <h3 className="font-semibold">
            {projects.length
              ? 'No matching projects'
              : 'No saved projects yet'}
          </h3>

          <p className="max-w-md text-sm text-muted-foreground">
            {projects.length
              ? 'Try another search term.'
              : 'Create a project to keep your site assessment organized.'}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((project) => (
            <article
              key={project.id}
              className="rounded-xl border border-border bg-card p-5 shadow-xs transition hover:border-primary/50 hover:shadow-md"
            >
              <div className="flex items-start justify-between">
                <Link
                  href={`/saved-projects/${project.id}`}
                  aria-label={`Open ${project.name}`}
                  className="flex size-10 items-center justify-center rounded-lg bg-muted hover:bg-primary/10"
                >
                  <FolderKanban className="size-5" />
                </Link>

                <button
                  aria-label={`Delete ${project.name}`}
                  onClick={() => deleteProject(project)}
                  className="rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                >
                  <Trash2 className="size-4" />
                </button>
              </div>

              <Link
                href={`/saved-projects/${project.id}`}
                className="block rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <h3 className="mt-4 font-semibold hover:text-primary">
                  {project.name}
                </h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  {project.type}
                </p>

                <div className="mt-4 flex flex-col gap-2 text-xs text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <MapPin className="size-3.5" />
                    {project.location}
                  </span>

                  <span className="flex items-center gap-2">
                    <CalendarDays className="size-3.5" />
                    Created{' '}
                    {new Date(project.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="mt-4 text-xs font-medium text-primary">
                  View project details →
                </p>
              </Link>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
