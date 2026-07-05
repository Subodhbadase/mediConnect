import { useState, useEffect } from 'react'
import { doctorService } from '../../services/api'
import { DAYS, capitalize } from '../../utils/helpers'
import { Save, Plus, Trash2, Clock } from 'lucide-react'
import { LoadingSpinner } from '../../components/ui/index'
import toast from 'react-hot-toast'

const EMPTY_SLOT = {
  day:          'monday',
  startTime:    '09:00',
  endTime:      '17:00',
  slotDuration: 30,
  isActive:     true,
}

export default function DoctorAvailability() {
  const [slots,   setSlots]   = useState([])
  const [saving,  setSaving]  = useState(false)
  const [loading, setLoading] = useState(true)

  // Load existing availability
  useEffect(() => {
    doctorService.getMyProfile()
      .then(r => {
        const avail = r.data.data?.availability || []
        // Add a local key for React — never sent to server
        const withKeys = avail.map((s, i) => ({ ...s, _localKey: i + 1 }))
        setSlots(withKeys)
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [])

  // Add a new slot
  const addSlot = () => {
    setSlots(prev => [
      ...prev,
      { ...EMPTY_SLOT, _localKey: Date.now() },
    ])
  }

  // Remove a slot
  const removeSlot = (localKey) => {
    setSlots(prev => prev.filter(s => s._localKey !== localKey))
  }

  // Update a field in a slot
  const updateSlot = (localKey, field, value) => {
    setSlots(prev =>
      prev.map(s =>
        s._localKey === localKey ? { ...s, [field]: value } : s
      )
    )
  }

  // Save to backend — strip _localKey and _id before sending
  const handleSave = async () => {
    setSaving(true)
    try {
      // Only send clean fields — no _id, no _localKey
      const cleaned = slots.map(slot => ({
        day:          slot.day,
        startTime:    slot.startTime,
        endTime:      slot.endTime,
        slotDuration: Number(slot.slotDuration) || 30,
        isActive:     slot.isActive !== false,
      }))

      await doctorService.updateAvailability({ availability: cleaned })
      toast.success('Availability saved successfully!')

    } catch (err) {
      const msg = err?.response?.data?.message || 'Save failed'
      toast.error(msg)
      console.error('Save error:', msg)
    } finally {
      setSaving(false)
    }
  }

  // Group slots by day for display
  const slotsByDay = DAYS.reduce((acc, day) => {
    acc[day] = slots.filter(s => s.day === day)
    return acc
  }, {})

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <LoadingSpinner size={32} />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="page-title">Manage Availability</h1>
          <p className="page-subtitle">Set your working hours for each day</p>
        </div>
        <div className="flex gap-2">
          <button onClick={addSlot} className="btn-secondary text-sm">
            <Plus size={15} />Add Slot
          </button>
          <button onClick={handleSave} disabled={saving} className="btn-primary text-sm">
            {saving ? <LoadingSpinner size={15} /> : <Save size={15} />}
            Save
          </button>
        </div>
      </div>

      {/* Slots grouped by day */}
      {slots.length === 0 ? (
        <div className="card p-10 text-center">
          <Clock size={32} className="text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500">No availability set yet.</p>
          <p className="text-sm text-slate-400 mt-1">Click "Add Slot" to set your working hours.</p>
          <button onClick={addSlot} className="btn-primary mt-4 text-sm">
            <Plus size={14} />Add First Slot
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {DAYS.map(day => {
            const daySlots = slotsByDay[day]
            if (daySlots.length === 0) return null

            return (
              <div key={day} className="card overflow-hidden">
                {/* Day header */}
                <div className="flex items-center justify-between px-4 py-3 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-700">
                  <div className="flex items-center gap-2">
                    <Clock size={15} className="text-teal-600" />
                    <span className="font-semibold text-sm text-slate-700 dark:text-slate-300">
                      {capitalize(day)}
                    </span>
                    <span className="badge-teal">
                      {daySlots.length} slot{daySlots.length > 1 ? 's' : ''}
                    </span>
                  </div>
                </div>

                {/* Slots for this day */}
                <div className="divide-y divide-slate-50 dark:divide-slate-800">
                  {daySlots.map(slot => (
                    <div key={slot._localKey} className="flex items-center gap-3 px-4 py-3 flex-wrap">

                      {/* Day selector */}
                      <select
                        value={slot.day}
                        onChange={e => updateSlot(slot._localKey, 'day', e.target.value)}
                        className="input-field py-1.5 text-sm w-32"
                      >
                        {DAYS.map(d => (
                          <option key={d} value={d}>{capitalize(d)}</option>
                        ))}
                      </select>

                      {/* Time range */}
                      <div className="flex items-center gap-2">
                        <input
                          type="time"
                          value={slot.startTime}
                          onChange={e => updateSlot(slot._localKey, 'startTime', e.target.value)}
                          className="input-field py-1.5 text-sm w-32"
                        />
                        <span className="text-slate-400 text-sm">to</span>
                        <input
                          type="time"
                          value={slot.endTime}
                          onChange={e => updateSlot(slot._localKey, 'endTime', e.target.value)}
                          className="input-field py-1.5 text-sm w-32"
                        />
                      </div>

                      {/* Slot duration */}
                      <select
                        value={slot.slotDuration}
                        onChange={e => updateSlot(slot._localKey, 'slotDuration', Number(e.target.value))}
                        className="input-field py-1.5 text-sm w-32"
                      >
                        {[15, 20, 30, 45, 60].map(d => (
                          <option key={d} value={d}>{d} min slots</option>
                        ))}
                      </select>

                      {/* Active toggle */}
                      <label className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={slot.isActive}
                          onChange={e => updateSlot(slot._localKey, 'isActive', e.target.checked)}
                          className="w-4 h-4 accent-teal-600 rounded"
                        />
                        Active
                      </label>

                      {/* Delete button */}
                      <button
                        onClick={() => removeSlot(slot._localKey)}
                        className="p-1.5 hover:text-rose-500 transition-colors ml-auto"
                        title="Remove this slot"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}

          {/* Days with no slots */}
          <div className="card p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase mb-3">
              Days not set (click Add Slot to add)
            </p>
            <div className="flex flex-wrap gap-2">
              {DAYS.filter(day => slotsByDay[day].length === 0).map(day => (
                <button
                  key={day}
                  onClick={() => setSlots(prev => [...prev, { ...EMPTY_SLOT, day, _localKey: Date.now() + Math.random() }])}
                  className="px-3 py-1.5 border border-dashed border-slate-300 dark:border-slate-600 text-slate-400 dark:text-slate-500 rounded-xl text-xs hover:border-teal-400 hover:text-teal-600 transition-all"
                >
                  + {capitalize(day)}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Save button at bottom */}
      {slots.length > 0 && (
        <div className="flex justify-end pb-6">
          <button onClick={handleSave} disabled={saving} className="btn-primary px-8">
            {saving ? <LoadingSpinner size={16} /> : <Save size={15} />}
            {saving ? 'Saving...' : 'Save Availability'}
          </button>
        </div>
      )}
    </div>
  )
}