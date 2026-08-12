const WordListPage = ({ words, toggleWordList }) => {

    const handleCloseMenu = () => toggleWordList(false)
    return (
        <div className="wordList_page">
            <div className="title">
                <span onClick={handleCloseMenu}>X</span>
            </div>
            <ol className="wordList_page_list">
                {words.map((word, i) => (
                    <li key={i}>{word}</li>
                ))}
            </ol>
        </div>
    )
}


export default WordListPage