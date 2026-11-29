import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { HiOutlineCheck, HiOutlineRefresh } from 'react-icons/hi'
import { Modal } from '../ui/Modal'
import { Button } from '../ui/Button'
import type { BiBWithMetrics, BiBSize } from '../../types'
import { useInventoryStore } from '../../store/useInventoryStore'

const FLAVORS = [
  'Coca-Cola',
  'Diet Coke',
  'Sprite',
  'Dr Pepper',
  'Lemonade',
  'Root Beer',
  'Pepsi',
  'Mountain Dew',
  'Sweet Tea',
  'Fruit Punch',
  'Ginger Ale',
  'Cherry Coke',
]

const STEPS = [
  { title: 'Remove old BiB', description: 'Disconnect the hose and remove the empty or low BiB from the sensor base.' },
  { title: 'Place new BiB', description: 'Set the new bag-in-box onto the Smart BiB Sensor Base and reconnect the syrup line.' },
  { title: 'Confirm flavor and size', description: 'Verify the flavor and container size match the installed BiB.' },
  { title: 'Reset to full', description: 'Confirm the sensor reading is reset to 100% capacity for this slot.' },
]

interface ReplaceBiBModalProps {
  bib: BiBWithMetrics | null
  open: boolean
  onClose: () => void
}

export function ReplaceBiBModal({ bib, open, onClose }: ReplaceBiBModalProps) {
  const replaceBiB = useInventoryStore((s) => s.replaceBiB)
  const [step, setStep] = useState(1)
  const [flavor, setFlavor] = useState('')
  const [size, setSize] = useState<BiBSize>('5 gal')

  const handleClose = () => {
    setStep(1)
    onClose()
  }

  useEffect(() => {
    if (open && bib) {
      setStep(1)
      setFlavor(bib.flavor)
      setSize(bib.size)
    }
  }, [open, bib])

  const handleConfirm = () => {
    if (!bib || !replaceBiB(bib.id, flavor, size)) {
      toast.error('Could not replace this BiB. Check the slot, flavor, and size.')
      return
    }
    toast.success('BiB replaced successfully')
    handleClose()
  }

  const flavors = bib && !FLAVORS.includes(bib.flavor) ? [bib.flavor, ...FLAVORS] : FLAVORS
  const currentStep = STEPS[step - 1]
  const isLastStep = step === STEPS.length

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={`Replace BiB · ${bib?.label ?? ''}`}
      footer={
        <>
          {step > 1 && (
            <Button variant="ghost" onClick={() => setStep((s) => s - 1)}>
              Back
            </Button>
          )}
          <Button variant="secondary" onClick={handleClose}>
            Cancel
          </Button>
          {isLastStep ? (
            <Button onClick={handleConfirm} disabled={!bib || !flavor.trim()}>
              <HiOutlineCheck className="h-4 w-4" />
              Confirm Reset
            </Button>
          ) : (
            <Button onClick={() => setStep((s) => s + 1)}>
              Continue
            </Button>
          )}
        </>
      }
    >
      <div>
        <div className="mb-6 flex items-center gap-2">
          {STEPS.map((_, index) => (
            <div
              key={index}
              className={[
                'h-1.5 flex-1 rounded-full transition-colors',
                index < step ? 'bg-accent' : 'bg-surface',
              ].join(' ')}
            />
          ))}
        </div>

        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
          Step {step} of {STEPS.length}
        </p>
        <h3 className="mt-1 text-base font-semibold text-text-primary">{currentStep?.title}</h3>
        <p className="mt-2 text-sm text-text-secondary">{currentStep?.description}</p>

        {step === 3 && (
          <div className="mt-5 space-y-4 rounded-lg bg-surface p-4">
            <div>
              <label htmlFor="replace-flavor" className="mb-1.5 block text-sm font-medium text-text-primary">
                Flavor
              </label>
              <select
                id="replace-flavor"
                value={flavor}
                onChange={(e) => setFlavor(e.target.value)}
                className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              >
                {flavors.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="replace-size" className="mb-1.5 block text-sm font-medium text-text-primary">
                Size
              </label>
              <select
                id="replace-size"
                value={size}
                onChange={(e) => {
                  const value = e.target.value
                  if (value === '5 gal' || value === '2.5 gal') setSize(value)
                }}
                className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm text-text-primary focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20"
              >
                <option value="5 gal">5 gal</option>
                <option value="2.5 gal">2.5 gal</option>
              </select>
            </div>
          </div>
        )}

        {step === 4 && bib && (
          <div className="mt-5 rounded-lg border border-border bg-surface-card p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent-light text-accent">
                <HiOutlineRefresh className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">
                  {flavor} · {size}
                </p>
                <p className="text-sm text-text-secondary">
                  Slot {bib.slot} will reset to 100% remaining capacity.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  )
}
