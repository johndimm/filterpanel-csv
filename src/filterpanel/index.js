// Vendored from the filterpanel npm package (github.com/johndimm/filterpanel)
// and extended with:
//   - range sliders for numeric fields (type: 'range')
//   - conditional "etc" facets for list fields (etcOf: '<list field>'):
//     shown once the list field has a selection, they narrow with AND
//   - facets with a single value are hidden
//   - the Open link calls onOpen, so the host can keep the loaded dataset
import React, { useState, useEffect, createRef } from 'react'
import FeatureFilter from './FeatureFilter'
import RangeFilter from './RangeFilter'
import SearchFilter from './SearchFilter'
import GlobalStyles from './GlobalStyles'

const FilterPanel = ({ originalArray, callback, query, filterFields, searchFields, debug, onOpen }) => {
	const [refs, setRefs] = useState([])
	const [outputMasks, setoutputMasks] = useState([])
	const [inputMasks, setinputMasks] = useState([])
	// Checked values per field, so "etc" facets know what their base list selected.
	const [checked, setChecked] = useState({})

	useEffect(() => {
		// Load the arrays with "true", so everything is by default on.
		const allIn = originalArray.map(() => true)

		let masks = []
		for (let i = 0; i < filterFields.length + 1; i++) masks.push(allIn)

		setoutputMasks(masks)
		setinputMasks(masks)
		setChecked({})

		setRefs(
			Array(filterFields.length)
				.fill()
				.map((_, i) => refs[i] || createRef())
		)
	}, [originalArray, filterFields])

	const aggregateMasks = (sourceIdx, outputMask) => {
		outputMasks[sourceIdx] = outputMask
		setoutputMasks(outputMasks)

		// Make a mask for each filter that merges all the other filter masks.
		const newInputMasks = outputMasks.map((_, filterIdx) => {
			return originalArray.map((val, idx) => {
				for (let i = 0; i < outputMasks.length; i++) {
					if (i != filterIdx && outputMasks[i] && !outputMasks[i][idx]) return false
				}
				return true
			})
		})

		setinputMasks(newInputMasks)

		// Send results to parent: records that pass every filter.
		const filteredData = []
		originalArray.forEach((record, idx) => {
			for (let i = 0; i < outputMasks.length; i++) {
				if (outputMasks[i] && !outputMasks[i][idx]) return
			}
			filteredData.push(record)
		})

		callback(filteredData)
	}

	const clearInterface = (e) => {
		e.preventDefault()
		refs.forEach((ref) => {
			if (ref.current) ref.current.clear()
		})
		setChecked({})
	}

	const onChecked = (field, values) => {
		setChecked((prev) => ({ ...prev, [field]: values }))
	}

	const filters = filterFields.map((val, idx) => {
		const sortOrder = 'order' in val ? val.order : 'frequency'

		const debugMasks =
			idx in inputMasks && idx in outputMasks && debug ? (
				<div className='fp_debug'>
					in: {JSON.stringify(inputMasks[idx]).replace(/true/g, '1').replace(/false/g, '0')}
					<br />
					out: {JSON.stringify(outputMasks[idx]).replace(/true/g, '1').replace(/false/g, '0')}
				</div>
			) : null

		if (val.type === 'range') {
			return (
				<div key={val.field}>
					<RangeFilter
						title={val.title}
						ref={refs[idx]}
						originalArray={originalArray}
						field={val.field}
						unit={val.unit}
						callback={(data) => aggregateMasks(idx, data)}
						inputMasks={inputMasks[idx]}
					/>
					{debugMasks}
				</div>
			)
		}

		// An "etc" facet appears only after its base list has a selection.
		const base = val.etcOf
		const baseChecked = base ? checked[base] || [] : []
		const hidden = base && baseChecked.length === 0

		return (
			<div key={val.field + (val.etcOf ? '_etc' : '')} style={{ display: hidden ? 'none' : 'block' }}>
				<FeatureFilter
					title={val.title}
					ref={refs[idx]}
					originalArray={originalArray}
					field={val.field}
					order={sortOrder}
					callback={(data) => aggregateMasks(idx, data)}
					inputMasks={inputMasks[idx]}
					isList={val.isList}
					matchAll={!!base}
					excludeValues={baseChecked}
					disabled={hidden}
					onChecked={base ? null : (values) => onChecked(val.field, values)}
				/>
				{debugMasks}
			</div>
		)
	})

	const idx = filterFields.length

	return (
		<div className='fp_filter_panel'>
			<GlobalStyles />
			<div className='fp_buttons'>
				<a
					href='#'
					className='fp_home_button'
					title='Open a dataset, edit the schema, or go back to the catalog'
					onClick={(e) => {
						e.preventDefault()
						onOpen()
					}}
				>
					Open
				</a>
				<div className='fp_clear_button' onClick={clearInterface}>
					clear
				</div>
			</div>

			<SearchFilter
				title='Search'
				originalArray={originalArray}
				callback={(data) => aggregateMasks(idx, data)}
				query={query}
				searchFields={searchFields}
			/>
			{filters}
		</div>
	)
}

export default FilterPanel
