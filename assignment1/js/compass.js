/**
 * Live qibla: turn the phone's compass into a needle that keeps pointing at the
 * Kaaba as you rotate.
 *
 * Without a magnetometer the card still shows the bearing as a number, which is
 * all a desktop visitor can use anyway.
 */

export const supported = () => typeof DeviceOrientationEvent !== 'undefined';

/** iOS gates the sensor behind a permission call that must follow a tap. */
export const needsPermission = () =>
  supported() && typeof DeviceOrientationEvent.requestPermission === 'function';

export async function ask() {
  if (!needsPermission()) return supported() ? 'granted' : 'unsupported';
  try {
    return await DeviceOrientationEvent.requestPermission();
  } catch {
    return 'denied';
  }
}

let listener = null;
let eventName = null;

/**
 * @param {function(number|null, boolean):void} onHeading
 *   Called with degrees clockwise from true north, and whether the reading is
 *   absolute. Null means the device reported nothing usable.
 * @returns {function():void} stop
 */
export function watch(onHeading) {
  stop();
  // iOS reports a true-north heading directly; Android needs the absolute event.
  eventName = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';

  listener = (event) => {
    let heading = null;
    let absolute = Boolean(event.absolute);

    if (typeof event.webkitCompassHeading === 'number') {
      heading = event.webkitCompassHeading;
      absolute = true;
    } else if (typeof event.alpha === 'number') {
      // alpha counts anticlockwise from the device's zero, so flip it.
      heading = (360 - event.alpha) % 360;
    }
    onHeading(heading, absolute);
  };

  window.addEventListener(eventName, listener, true);
  return stop;
}

export function stop() {
  if (listener && eventName) window.removeEventListener(eventName, listener, true);
  listener = null;
  eventName = null;
}

/** How far to rotate the needle so it points at the Kaaba from where you stand. */
export const needleAngle = (qiblaBearing, heading) =>
  heading === null ? qiblaBearing : (((qiblaBearing - heading) % 360) + 360) % 360;
