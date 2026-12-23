#
### plain text
#
Hello, World
---
$.out("Hello, World\n");
===
Hello, World
#
### simple expression
#
Hello, ${world}.
===
Hello, Earth.
^^^
35:     $.dom.append($n, var_0);
#
#
### simple expression in attribute
#
<div class="${world}">
===
<div class="Earth">
#
### sly-text with simple string
#
<p data-sly-text="${'Hello, world.'}">This text would never be shown.</p>
===
<p>Hello, world.</p>
#
### sly-text with variable
#
<p data-sly-text="${properties.title}">This text would never be shown.</p>
===
<p>Hello, world.</p>
#
### join filter test
#
Fruits: ${['Apple', 'Banana', 'Orange'] @ join='*'}
===
Fruits: Apple*Banana*Orange
^^^
35:     $.dom.append($n, var_0);
#
### join filter test with variables
#
Fruits: ${properties.fruits @ join=properties.comma}
===
Fruits: Apple, Banana, Orange
^^^
35:     $.dom.append($n, var_0);
#
### string OR
#
${properties.pageTitle || properties.title || 'string constant'}
${properties.foo || properties.title || 'string constant'}
${'string constant' || properties.pageTitle || properties.title}
===
Hello, world.
bar
string constant
^^^
34:     $.dom.append($n, var_0);
#
### comparison
#
${nullValue1 == nullValue2}
${nullValue1 != nullValue2}
${stringValue1 == stringValue2}
${stringValue1 != stringValue2}
${stringValue1 != stringValue3}
${numberValue1 < numberValue2}
${numberValue1 <= numberValue2}
${numberValue1 == numberValue2}
${numberValue1 >= numberValue2}
${numberValue1 > numberValue2}
${numberValue1 != numberValue2}
${booleanValue1 == booleanValue2}
${booleanValue1 != booleanValue2}
${stringValue1 == 'hello'}
===
true
false
true
false
true
false
true
true
true
false
false
true
false
true
^^^
34:     $.dom.append($n, var_0);
#
### boolean casting
#
${!0}
${!''}
${!""}
${![]}
${!"false"}
${![0]}
===
true
true
true
true
false
false
^^^
34:     $.dom.append($n, var_0);
#
### string casting
#
${0}
${true}
${false}
${[1, 2, 3]}
${[true, false]}
${['foo', 'bar']}
${['foo', '']}
===
0
true
false
1,2,3
true,false
foo,bar
foo,
^^^
34:     $.dom.append($n, var_0);
#
### comments
#
<!-- This is normal HTML comment -->
<!--/* The content of this comment will be removed from the output. */-->
<!-- Page title: ${properties.title} -->
===
<!-- This is normal HTML comment -->

<!-- Page title: Hello, world. -->
#
### multiple plugins
#
<div class="foo" data-sly-attribute.class="${'bar'}" data-sly-text="${'Hello, World'}">This is not shown</div>
===
<div class="bar">Hello, World</div>
^^^
35:     if (!$.col.empty(var_attrValue_class0)) {
#
### string constant test
#
<div>${'\\\"\''}</div>
===
<div>\"'</div>
#
### braced Unicode string constant
#
<div>${'\\\"\'\u{1f600}'}</div>
===
<div>\"'😀</div>
#
### relational string
#
${'a' in 'abc'}
${'ab' in 'abc'}
${'bc' in 'abc'}
${'abc' in 'abc'}
${'d' in 'abc'}
===
true
true
true
true
false
#
### relational array
#
${'Apple' in properties.fruits}
${'Banana' in properties.fruits}
${'Coconut' in properties.fruits}
===
true
true
false
#
### relational key
#
${'title' in properties}
${'nokey' in properties}
===
true
false
#
### negative numbers
#
${-1}
===
-1
#
###
