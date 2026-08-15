const WordListPage = ({ words, toggleWordList }) => {

    const handleCloseMenu = () => toggleWordList(false)
    return (
        <div className="wordList_page">
            <div className="title">
                <span onClick={handleCloseMenu}>X</span>
            </div>
            <ol className="wordList_page_list">
                {words.map((word, i) => (
                    <li key={i} className="wordList_item">
                        <span className="wordList_item_word">{word.text}</span>
                        <span className="wordList_item_translation">
                            {word.isLoading
                                ? "…"
                                : word.error
                                    ? "—"
                                    : word.translation}
                        </span>
                    </li>
                ))}
            </ol>
        </div>
    )
}


export default WordListPage