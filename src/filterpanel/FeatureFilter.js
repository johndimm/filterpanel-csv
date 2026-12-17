import React, { useState, useEffect, forwardRef, useImperativeHandle } from 'react'

const DEFAULT_NUM_USERS = 11
const MAXCHAR_CATEGORY = 24
const MAX_CHECKBOXES = 150
const MAX_TOP_VALUES = 1000

// Shorten a string to less than maxLen characters without truncating words.
function shorten(str, maxLen, separator = ' ') {
	str = String(str)
	if (str.length <= maxLen) return str
	const cut = str.lastIndexOf(separator, maxLen)
	return (cut > 0 ? str.substr(0, cut) : str.substr(0, maxLen)) + ' . . .'
}

const isEmpty = (v) => v == null || v === '' || v === 'N/A' || v === 'null'

const splitList = (v) => String(v).split(', ').filter((x) => x !== '')

const FeatureFilter = forwardRef(
	(
		{ title, originalArray, field, callback, inputMasks, order, isList, matchAll, excludeValues, disabled, onChecked },
		ref
	) => {
		const [checkedBoxes, setCheckedBoxes] = useState({})
		const [showAll, setShowAll] = useState(false)
		const exclude = excludeValues || []

		useImperativeHandle(ref, () => ({
			clear() {
				setCheckedBoxes({})
				setShowAll(false)
			}
		}))

		// A hidden "etc" facet must not keep filtering.
		useEffect(() => {
			if (disabled && Object.values(checkedBoxes).some(Boolean)) setCheckedBoxes({})
		}, [disabled])

		// Values selected in the base list cannot also be selected here.
		useEffect(() => {
			if (exclude.some((v) => checkedBoxes[v])) {
				const next = { ...checkedBoxes }
				exclude.forEach((v) => delete next[v])
				setCheckedBoxes(next)
			}
		}, [exclude.join('\u0001')])

		const updateCounts = () => {
			let c = {}

			const addOne = (v) => {
				if (exclude.includes(v)) return
				if (v in c) c[v]++
				else c[v] = 1
			}
			// Any checked categories must be displayed to allow the user to uncheck,
			// even if there are 0 users.
			Object.keys(checkedBoxes).forEach((item) => {
				if (checkedBoxes[item]) c[item] = 0
			})

			// Count the number of items in each category of this feature
			// that pass all the other filters.
			originalArray.forEach((item, idx) => {
				if (inputMasks && inputMasks.length > 0 && !inputMasks[idx]) return
				const v = item[field]
				if (isEmpty(v)) return
				if (isList && typeof v !== 'object') splitList(v).forEach(addOne)
				else addOne(v)
			})

			return c
		}

		const checkboxClicked = (e) => {
			setCheckedBoxes({
				...checkedBoxes,
				[e.currentTarget.name]: e.currentTarget.checked
			})
		}

		const selectOnly = (val) => {
			setCheckedBoxes({ [val]: true })
		}

		const sortCategories = (order, a, b, countsa, countsb) => {
			if (order === 'frequency') {
				// Major sort by counts, minor by alpha.
				if (countsb != countsa) return countsb - countsa
			}
			if (order === 'numeric') return parseFloat(a) - parseFloat(b)
			if (order === 'value') return a < b ? -1 : a > b ? 1 : 0

			// 'alpha': descending (years show most recent first)
			const nameA = String(a).toLowerCase(),
				nameB = String(b).toLowerCase()
			if (nameA > nameB) return -1
			if (nameA < nameB) return 1
			return 0
		}

		let numPopulated = 0

		const makeCheckbox = (val, idx, counts) => {
			let short = shorten(val, MAXCHAR_CATEGORY)
			if (short.length == 0) short = 'None'

			let count
			if (counts[val] > 0) {
				count = <span className='fp_feature_count'>({counts[val]})</span>
			}

			if (counts[val] !== 0) numPopulated++

			const color = counts[val] === 0 ? '#AAAAAA' : 'black'

			if (!showAll && idx >= DEFAULT_NUM_USERS) return null

			return (
				<div key={val}>
					<input
						type='checkbox'
						onChange={checkboxClicked}
						name={val}
						checked={!!checkedBoxes[val]}
					/>
					<span className='fp_pointer' title={val} style={{ color: color }} onClick={() => selectOnly(val)}>
						{short} {count}
					</span>
				</div>
			)
		}

		useEffect(() => {
			// Create an array with just the selected categories.
			const checkedCategories = Object.keys(checkedBoxes).filter((val) => checkedBoxes[val])
			if (onChecked) onChecked(checkedCategories)

			// Generate the output mask.
			const outputMask = originalArray.map((record) => {
				// If nothing is checked, it's as if everything were checked.
				if (checkedCategories.length === 0) return true
				const v = record[field]
				if (isEmpty(v)) return false

				if (isList) {
					const parts = splitList(v)
					// "etc" facets narrow: the row must have every checked value.
					if (matchAll) return checkedCategories.every((c) => parts.includes(c))
					return checkedCategories.some((c) => parts.includes(c))
				}
				return checkedCategories.includes(String(v))
			})

			// Send to parent.
			callback(outputMask)
		}, [checkedBoxes])

		const counts = updateCounts()
		const keys = Object.keys(counts)

		let UI = keys
			.sort((a, b) => sortCategories(order, a, b, counts[a], counts[b]))
			.map((val, idx) => makeCheckbox(val, idx, counts))

		// Too many values to list them all. Lists and moderately large facets
		// show their most frequent values; huge ones (names, titles) wait until
		// other selections narrow them down.
		const tooMany = keys.length > MAX_CHECKBOXES
		if (tooMany) {
			const topN = isList || keys.length <= MAX_TOP_VALUES
			const sel = keys.filter((el) => checkedBoxes[el])
			const top = topN
				? keys
						.slice()
						.sort((a, b) => counts[b] - counts[a])
						.filter((k) => !checkedBoxes[k])
						.slice(0, DEFAULT_NUM_USERS)
				: []
			UI = [...sel, ...top].map((val, idx) => makeCheckbox(val, 0, counts))
		}

		// Nothing to choose from: a single value (unless it is checked) or none.
		const anyChecked = keys.some((k) => checkedBoxes[k])
		if (UI.length === 0 || (keys.length < 2 && !anyChecked)) return null

		let moreLink = null
		const leftOver = numPopulated - DEFAULT_NUM_USERS
		if (leftOver > 0 && !tooMany)
			moreLink = showAll ? (
				<div className='fp_more_link' onClick={() => setShowAll(false)}>
					... less ...
				</div>
			) : (
				<div className='fp_more_link' onClick={() => setShowAll(true)}>
					...{leftOver} more...
				</div>
			)

		return (
			<div className='fp_feature_filter'>
				<h3>{title}</h3>
				{UI}
				{tooMany && UI.length > 0 && <div className='fp_more_link'>top {DEFAULT_NUM_USERS} of {keys.length}</div>}
				{moreLink}
			</div>
		)
	}
)

export default FeatureFilter
