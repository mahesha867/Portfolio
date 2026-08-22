import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';

const timelineData = [
  { label: 'OVERALL CGPA', value: '9.26', sub: '/ 10 CGPA' },
  { label: 'SEM 2 SGPA', value: '9.55', sub: '/ 10 SGPA' },
  { label: 'SEM 1 SGPA', value: '8.95', sub: '/ 10 SGPA' },
  { label: 'TNEA CUTOFF', value: '198', sub: '/ 200' },
  { label: 'CLASS XII', value: '588', sub: '/ 600 · 98%' },
  { label: 'CLASS X', value: '489', sub: '/ 500 · 97.8%' },
];

export default function Academics() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="academics" className="section" ref={ref}>
      <motion.p
        initial={{ opacity: 0 }}
        animate={inView ? { opacity: 1 } : {}}
        transition={{ duration: 0.6 }}
        className="text-section-label"
        style={{ marginBottom: '2rem' }}
      >
        03 — EDUCATION
      </motion.p>

      <motion.h2
        initial={{ opacity: 0, y: 30 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
        className="text-section-title"
        style={{ marginBottom: '3.5rem' }}
      >
        Academic Journey.
      </motion.h2>

      {/* Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8, delay: 0.4 }}
        className="timeline-desktop"
        style={{
          border: '1px solid var(--border)',
        }}
      >
        {timelineData.map((item, i) => (
          <div key={item.label} className="timeline-item">
            <p className="timeline-label">{item.label}</p>
            <p className="timeline-value">{item.value}</p>
            <p className="timeline-sub">{item.sub}</p>
          </div>
        ))}
      </motion.div>

      {/* Separator */}
      <div className="separator" style={{ marginTop: '5rem' }} />
    </section>
  );
}