import React from 'react'

const GlobalStyles = () => {
    return <div>
<style global="true" jsx="true">{`
:root {
	--factor: 1;
}

.fp_feature_filter {
	font-weight: 300;
	font-size: 12pt;
	max-height: 1000px;
	overflow: auto;
	clear: both;
}

.fp_feature_filter input {
	margin-right: 10px;
}

.fp_feature_filter input[type='text'] {
	width: 153px;
}

.fp_feature_filter span {
	white-space: nowrap;
	cursor: pointer;
}
			
.fp_filter_panel {
	width: 250px;
	float: left;
	margin: 10px;
	padding: 10px;
	border: 1px solid gray;
	margin-bottom: 100px;
}

.fp_buttons {
	width: 100%;
	clear: both;
}

.fp_clear_button {
	float: right;
	cursor: pointer;
}

.fp_home_button {
	float: left;
	cursor: pointer;
	color: #2244aa;
}

.fp_more_link {
	width: 100%;
	text-align: center;
	margin-top: 10px;
	cursor: pointer;
	font-style: italic;
	font-size: 10pt;
}

.fp_feature_count {
	font-size: 9pt;
	color: gray;
}

.fp_pointer {
	cursor: pointer;
}

.fp_debug {
	font-size: 10pt;
	border: 1px solid black;
	margin: 10px;
	padding: 3px;
}				

.fp_range_filter h3 {
	margin-bottom: 6px;
}

.fp_range_unit {
	font-size: 9pt;
	font-weight: 300;
	color: gray;
}

/* Rail + selected segment; the two inputs sit on top with transparent tracks. */
.fp_range_track {
	position: relative;
	height: 22px;
}

.fp_range_rail,
.fp_range_fill {
	position: absolute;
	top: 9px;
	height: 4px;
	border-radius: 2px;
}

.fp_range_rail {
	left: 8px;
	right: 8px;
	background: #ddd;
}

.fp_range_fill {
	background: #1a73e8;
}

.fp_range_track input[type='range'] {
	position: absolute;
	top: 0;
	left: 0;
	width: 100%;
	height: 22px;
	margin: 0;
	padding: 0;
	pointer-events: none;
	background: transparent;
	-webkit-appearance: none;
	appearance: none;
	z-index: 2;
}

.fp_range_track input[type='range']:focus {
	outline: none;
}

.fp_range_track input[type='range']::-webkit-slider-runnable-track {
	height: 22px;
	background: transparent;
}

.fp_range_track input[type='range']::-moz-range-track {
	background: transparent;
}

.fp_range_track input[type='range']::-webkit-slider-thumb {
	pointer-events: auto;
	-webkit-appearance: none;
	width: 16px;
	height: 16px;
	margin-top: 3px;
	border-radius: 50%;
	background: #fff;
	border: 2px solid #1a73e8;
	box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
	cursor: grab;
}

.fp_range_track input[type='range']::-moz-range-thumb {
	pointer-events: auto;
	width: 12px;
	height: 12px;
	border-radius: 50%;
	background: #fff;
	border: 2px solid #1a73e8;
	box-shadow: 0 1px 2px rgba(0, 0, 0, 0.25);
	cursor: grab;
}

.fp_range_track input[type='range']:active::-webkit-slider-thumb {
	cursor: grabbing;
	background: #e8f0fe;
}

.fp_range_track input[type='range']:focus-visible::-webkit-slider-thumb {
	box-shadow: 0 0 0 3px rgba(26, 115, 232, 0.3);
}

.fp_range_values {
	display: flex;
	justify-content: space-between;
	font-size: 10pt;
	color: #555;
	margin-top: 2px;
}

.fp_range_active {
	color: #1a73e8;
	font-weight: 500;
}

.fp_range_reset {
	color: #1a73e8;
	cursor: pointer;
}

.fp_clear_search {
	border: 1px solid gray;
	cursor: pointer;
	padding: 2px;
	font-size: 10pt;
	margin-left: -5px;
}	
`}</style>	
</div>
}            

export default GlobalStyles