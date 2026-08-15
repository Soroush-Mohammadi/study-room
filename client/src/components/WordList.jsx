const WordList = ({ words }) => {
    return (
        <div className="wordList">
            <div className="wordList_title">
                <h5>Word List</h5>
            </div>
            <ol>

                {words.map((word, index) => (
                    <li key={index} className="wordList_item">
                        <p className="wordList_item_word">{word.text}</p>
                        <p className="wordList_item_translation">
                            {word.isLoading
                                ? "…"
                                : word.error
                                    ? "—"
                                    : word.translation}
                        </p>
                    </li>
                ))}
            </ol>
        </div>
    )
}


export default WordList