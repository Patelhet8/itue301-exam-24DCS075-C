import React, { lazy, Suspense } from 'react';

const ParcelCanvas = lazy(() => import('./ParcelCanvas'));

export default function ParcelScene({ stage = 'idle', className = '' }) {
  return (
    <div className={`parcel-scene ${className}`} aria-label="Animated 3D SwiftParcel delivery package">
      <Suspense fallback={<div className="scene-loading" aria-hidden="true" />}>
        <ParcelCanvas stage={stage} />
      </Suspense>
    </div>
  );
}
