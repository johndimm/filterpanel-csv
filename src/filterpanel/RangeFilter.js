import React, { useState, useEffect, useMemo, forwardRef, useImperativeHandle } from 'react'

// Two-handle range filter for a numeric field.
// Slider positions are percentiles of the values, so skewed fields
// (box office, vote counts) are as easy to use as evenly spread ones.
// While a handle is dragged only the labels move; the item list is
// filtered when the handle is released.
const STEPS = 100

const fmt = (n) => {
	if (n == null || !isFinite(n)) return ''
	const a = Math.abs(n)
	if (a >= 1e9) return +(n / 1e9).toPrecision(3) + 'B'
	if (a >= 1e6) return +(n / 1e6).toPrecision(3) + 'M'
	if (a >= 1e4) return +(n / 1e3).toPrecision(3) + 'K'
	return String(+n.toPrecision(3))
}

const RangeFilter = forwardRef(({ title, originalArray, field, unit, callback, inputMasks }, ref) => {
	// committed range (drives filtering) and draft range (follows the drag)
	const [range, setRange] = useState([0, STEPS])
	const [draft, setDraft] = useState([0, STEPS])

	useImperativeHandle(ref, () => ({
		clear() {
			setRange([0, STEPS])
			setDraft([0, STEPS])
		}
	}))

	// Sorted values over the whole dataset define the slider scale.
	const scale = useMemo(() => {
		const vals = []
		originalArray.forEach((r) => {
			const v = r[field]
			if (typeof v === 'number' && isFinite(v)) vals.push(v)
		})
		vals.sort((a, b) => a - b)
		return vals
	}, [originalArray, field])

	const valueAt = (pos) => {
		if (scale.length === 0) return null
		const i = Math.min(scale.length - 1, Math.round((pos / STEPS) * (scale.length - 1)))
		return scale[i]
	}

	const [lo, hi] = range
	const full = lo === 0 && hi === STEPS
	const loVal = valueAt(lo)
	const hiVal = valueAt(hi)

	useEffect(() => {
		const mask = originalArray.map((r) => {
			if (full) return true
			const v = r[field]
			return typeof v === 'number' && v >= loVal && v <= hiVal
		})
		callback(mask)
	}, [lo, hi, scale])

	const commit = () => {
		if (draft[0] !== range[0] || draft[1] !== range[1]) setRange(draft)
	}

	// Count of items in the committed range that pass the other filters.
	const shown = useMemo(() => {
		let n = 0
		originalArray.forEach((r, idx) => {
			if (inputMasks && inputMasks.length && !inputMasks[idx]) return
			const v = r[field]
			if (typeof v !== 'number') return
			if (!full && (v < loVal || v > hiVal)) return
			n++
		})
		return n
	}, [originalArray, inputMasks, lo, hi, scale])

	if (scale.length < 2 || scale[0] === scale[scale.length - 1]) return null

	const u = unit && !String(unit).startsWith('/') ? unit : ''
	const [dLo, dHi] = draft
	const dirty = dLo !== lo || dHi !== hi
	const handlers = {
		onPointerUp: commit,
		onMouseUp: commit,
		onTouchEnd: commit,
		onKeyUp: commit,
		onBlur: commit
	}

	return (
		<div className='fp_feature_filter fp_range_filter'>
			<h3>
				{title}
				{u && <span className='fp_range_unit'> {u}</span>}
			</h3>
			<div className='fp_range_track'>
				<div className='fp_range_rail' />
				<div className='fp_range_fill' style={{ left: `calc(8px + (100% - 16px) * ${dLo / STEPS})`, width: `calc((100% - 16px) * ${(dHi - dLo) / STEPS})` }} />
				<input
					type='range'
					min={0}
					max={STEPS}
					value={dLo}
					onChange={(e) => setDraft([Math.min(+e.target.value, dHi), dHi])}
					{...handlers}
					aria-label={`${title} minimum`}
					style={{ zIndex: dLo > STEPS - 10 ? 3 : 2 }}
				/>
				<input
					type='range'
					min={0}
					max={STEPS}
					value={dHi}
					onChange={(e) => setDraft([dLo, Math.max(+e.target.value, dLo)])}
					{...handlers}
					aria-label={`${title} maximum`}
				/>
			</div>
			<div className='fp_range_values'>
				<span className={dLo > 0 ? 'fp_range_active' : ''}>{fmt(valueAt(dLo))}</span>
				<span className={dHi < STEPS ? 'fp_range_active' : ''}>{fmt(valueAt(dHi))}</span>
			</div>
			<div className='fp_feature_count'>
				{dirty ? 'release to apply' : shown > 0 ? `${shown.toLocaleString()} items` : 'no items'}
				{!full && !dirty && (
					<span
						className='fp_range_reset'
						onClick={() => {
							setRange([0, STEPS])
							setDraft([0, STEPS])
						}}
					>
						{' '}· reset
					</span>
				)}
			</div>
		</div>
	)
})

export default RangeFilter
