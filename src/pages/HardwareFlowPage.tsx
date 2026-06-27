import { motion } from 'framer-motion'
import {
  HiOutlineArrowRight,
  HiOutlineChip,
  HiOutlineCloud,
  HiOutlineDatabase,
  HiOutlineDeviceMobile,
  HiOutlineServer,
  HiOutlineWifi,
} from 'react-icons/hi'
import { TabletLayout } from '../layouts/TabletLayout'
import { Card } from '../components/ui/Card'
import type { ReactNode } from 'react'

interface FlowStep {
  id: string
  title: string
  description: string
  icon: ReactNode
}

const FLOW_STEPS: FlowStep[] = [
  {
    id: 'sensor-base',
    title: 'Smart BiB Sensor Base',
    description:
      'Load-cell sensor base under each bag-in-box measures gross weight in real time as syrup is dispensed.',
    icon: <HiOutlineChip className="h-6 w-6" />,
  },
  {
    id: 'rack-controller',
    title: 'Smart BiB Rack Controller',
    description:
      'On-rack controller aggregates readings from up to 10 sensor bases and applies tare and hose offset calibration.',
    icon: <HiOutlineServer className="h-6 w-6" />,
  },
  {
    id: 'network',
    title: 'Ethernet / Wi-Fi',
    description:
      'Rack controllers connect to the campus network via wired Ethernet or Wi-Fi for reliable data transmission.',
    icon: <HiOutlineWifi className="h-6 w-6" />,
  },
  {
    id: 'cloud-api',
    title: 'Cloud API / IoT Service',
    description:
      'Telemetry is ingested by a cloud IoT service that validates readings, applies filtering, and routes events.',
    icon: <HiOutlineCloud className="h-6 w-6" />,
  },
  {
    id: 'database',
    title: 'Cloud Database',
    description:
      'Time-series inventory data, alert history, and replacement logs are stored for analytics and reporting.',
    icon: <HiOutlineDatabase className="h-6 w-6" />,
  },
  {
    id: 'dashboard',
    title: 'Worker App / Supervisor Dashboard',
    description:
      'Dining staff and supervisors monitor live inventory, receive alerts, and manage BiB replacements from any device.',
    icon: <HiOutlineDeviceMobile className="h-6 w-6" />,
  },
]

export function HardwareFlowPage() {
  return (
    <TabletLayout
      title="Hardware Flow"
      subtitle="How Smart BiB sensor data travels from the dispensing room to this dashboard"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="mx-auto max-w-2xl space-y-3"
      >
        {FLOW_STEPS.map((step, index) => (
          <div key={step.id}>
            <motion.div
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.06 }}
            >
              <Card padding="lg" className="flex gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-accent-light text-accent">
                  {step.icon}
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                    Step {index + 1}
                  </p>
                  <h3 className="mt-1 text-base font-semibold text-text-primary">{step.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
                    {step.description}
                  </p>
                </div>
              </Card>
            </motion.div>

            {index < FLOW_STEPS.length - 1 && (
              <div className="flex justify-center py-2 text-text-muted">
                <HiOutlineArrowRight className="h-5 w-5 rotate-90 sm:rotate-90" />
              </div>
            )}
          </div>
        ))}
      </motion.div>
    </TabletLayout>
  )
}
