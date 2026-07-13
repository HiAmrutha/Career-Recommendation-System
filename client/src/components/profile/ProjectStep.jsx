import React, { useState, useEffect } from 'react'
import StepCard from './StepCard'
import FormInput from '../FormInput'

const emptyProject = { title: '', description: '', githubLink: '' }

export default function ProjectStep({ projects, onChange }) {
  const [project, setProject] = useState(emptyProject)
  const [editIndex, setEditIndex] = useState(-1)

  useEffect(() => {
    if (editIndex >= 0) setProject(projects[editIndex] || emptyProject)
    else setProject(emptyProject)
  }, [editIndex, projects])

  const saveProject = () => {
    if (!project.title || !project.description) return
    const next = [...projects]
    if (editIndex >= 0) {
      next[editIndex] = project
    } else {
      next.push(project)
    }
    onChange(next)
    setEditIndex(-1)
  }

  const removeProject = idx => {
    onChange(projects.filter((_, i) => i !== idx))
  }

  return (
    <StepCard title="Projects" subtitle="Showcase your key projects and links.">
      <div className="grid grid-cols-1 gap-4">
        <FormInput name="projectTitle" placeholder="Project Title" value={project.title} onChange={e => setProject({ ...project, title: e.target.value })} />
        <textarea value={project.description} onChange={e => setProject({ ...project, description: e.target.value })} placeholder="Project description" className="w-full rounded-3xl border border-slate-300 p-4 min-h-[120px] focus:outline-none focus:ring-2 focus:ring-blue-200" />
        <FormInput name="projectLink" placeholder="Project Link (optional)" value={project.githubLink} onChange={e => setProject({ ...project, githubLink: e.target.value })} />
        <button type="button" onClick={saveProject} className="self-start rounded-full bg-blue-600 px-5 py-2 text-white hover:bg-blue-700 transition">
          {editIndex >= 0 ? 'Update Project' : 'Add Project'}
        </button>
      </div>
      <div className="space-y-3 mt-6">
        {projects.map((item, index) => (
          <div key={index} className="rounded-3xl border border-slate-200 p-4 bg-slate-50">
            <div className="flex justify-between items-start gap-3">
              <div>
                <p className="font-semibold text-slate-900">{item.title}</p>
                <p className="text-sm text-slate-600 mt-1">{item.description}</p>
                {item.githubLink && <a href={item.githubLink} target="_blank" rel="noreferrer" className="text-blue-600 text-sm mt-2 inline-block">View Link</a>}
              </div>
              <div className="flex gap-2 text-sm text-slate-600">
                <button type="button" onClick={() => setEditIndex(index)} className="hover:text-blue-600">Edit</button>
                <button type="button" onClick={() => removeProject(index)} className="hover:text-red-600">Remove</button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </StepCard>
  )
}
