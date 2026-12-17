import { useState } from 'react'
import styles from './Cards.module.css'
import { allKeys, resolveImage } from './Analyze'

export const OneItem = ({ item, setOneItem, setQuery, analysis }) => {
	const detail = allKeys(item, analysis, setQuery)
	const { image, imageBaseUrl, title } = analysis.card
	const poster = image ? resolveImage(item[image], imageBaseUrl) : null

	return (
		<div className={styles.popup_background} onClick={() => setOneItem(null)}>
			<div className={styles.one_item} onClick={(e) => e.stopPropagation()}>
				<span className={styles.close} onClick={() => setOneItem(null)}>
					&times;
				</span>
				{poster && <img src={poster} alt='' onError={(e) => (e.currentTarget.style.display = 'none')} />}
				<div className={styles.item_details}>
					{title && <div className={styles.one_item_title}>{item[title]}</div>}
					{detail}
				</div>
			</div>
		</div>
	)
}

const Card = ({ item, onClick, cardFields }) => {
	const [badImage, setBadImage] = useState(false)
	const title = cardFields.title ? item[cardFields.title] : ''
	const plot = cardFields.description ? item[cardFields.description] : ''
	const poster = resolveImage(item[cardFields.image], cardFields.imageBaseUrl)

	return (
		<div className={styles.item_card} onClick={onClick} title={title}>
			{!badImage && poster ? (
				<img src={poster} alt={title} onError={() => setBadImage(true)} />
			) : (
				<div className={styles.text_card}>
					<div className={styles.item_plot}>{plot}</div>
				</div>
			)}
			{title && <div className={styles.card_title}>{title}</div>}
		</div>
	)
}

export const Cards = ({ filteredData, setOneItem, end, cardFields }) => {
	return (
		<div>
			{filteredData.slice(0, end).map((val, idx) => (
				<Card item={val} key={idx} onClick={() => setOneItem(val)} cardFields={cardFields} />
			))}
		</div>
	)
}

export default { Cards, OneItem }
