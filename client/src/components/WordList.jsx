const WordList = ({ words }) => {
    return (
        <div className="wordList">
            <div className="wordList_title">
                <h5>Word List</h5>
            </div>
            <ol>

                {words.map((word, index) => (
                    <li key={index}>
                        <p>{word}</p>
                    </li>
                ))}
            </ol>
        </div>
    )
}


export default WordList