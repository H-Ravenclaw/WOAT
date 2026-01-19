console.log("The script is working")
const [, , ...args] = process.argv
console.log(args)

// yarn log-process-argv --foo --bar baz
// => [ '--foo', '--bar', 'baz' ]