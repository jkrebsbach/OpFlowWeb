/**
 * /procedure-profile.html page.
 */
define([
    'jquery',
    'opflow/model/cards',
    'opflow/model/item',
    'handlebars',
    'text!opflow/view/procedure-profile/procedure-template.html',
    'text!opflow/view/procedure-profile/required-template.html'
], function ($, cards, item, hbr, procedureTemplate, requiredTemplate) {

        var compiledProcedure = hbr.compile(procedureTemplate);
        var compiledRequired = hbr.compile(requiredTemplate);

        var init = function () {
            $('#root-procedure').on('click', '#add-procedure-btn', showAddProcedureModal);
            $('#root-required').on('click', '#add-item-btn', showAddItemModal);

            $('#procedure-group-select').on('change', loadProcedureGroup);
            $('#item-type-select').on('change', loadItems);

            $('#add-procedure-modal').on('click', '#save-procedure-btn', saveAddProcedure);
            $('#add-item-modal').on('click', '#save-item-btn', saveAddItem);

            refreshPage();
        };

        var refreshPage = function () {
            var $procedureGroup = $('#procedure-group-select');
            $procedureGroup.empty();

            cards.getCategories(function (data) {
                var option = '';
                for (var i = 0; i < data.length; i++) {
                    option += '<option value="' + data[i].CardCategoryID + '">' + data[i].CategoryName + '</option>';
                }
                $procedureGroup.append(option);

                loadProcedureGroup();
            });
        };

        var loadProcedureGroup = function () {
            var cardCategoryId = $('#procedure-group-select').val();

            cards.getProcedureProfile(cardCategoryId, function (data) {
                $('#procedure-pnl').html(compiledProcedure(data));
                $('#required-pnl').html(compiledRequired(data));
            });
        };

        var showAddProcedureModal = function () {
            $('#add-procedure-modal').modal('show');
            var $procedureCode = $('#add-procedure-select');
            $procedureCode.empty();

            cards.getCptCodes(function (data) {
                var option = '';
                for (var i = 0; i < data.length; i++) {
                    option += '<option value="' + data[i].CPTCode + '">' + data[i].CPTCode + ' - ' + data[i].ProcedureDescription + '</option>';
                }
                $procedureCode.append(option);
            });
        };

        var showAddItemModal = function () {
            $('#add-item-modal').modal('show');

            loadItems();
        };

        var loadItems = function () {
            var itemType = $('#item-type-select').val();
            var $item = $('#add-item-select');
            $item.empty();

            if (itemType == 'I') {
                item.getInstruments(function (data) {
                    var option = '';
                    for (var i = 0; i < data.length; i++) {
                        option += '<option value="' + data[i].ItemID + '">' + data[i].ItemDescription + '</option>';
                    }
                    $item.append(option);
                });
            } else {
                item.find(null, null, 0, function (data) {
                    var option = '';
                    for (var i = 0; i < data.length; i++) {
                        option += '<option value="' + data[i].ItemID + '">' + data[i].ItemDescription + '</option>';
                    }
                    $item.append(option);
                });
            }
        };

        var saveAddProcedure = function () {
            var cardCategoryId = $('#procedure-group-select').val();
            var cptCode = $('#add-procedure-select').val();

            $('#add-procedure-modal').modal('hide');
            
            cards.addCardCategoryProcedure(cardCategoryId, cptCode, function (data) {
                loadProcedureGroup();
            });
        };

        var saveAddItem = function () {
            var cardCategoryId = $('#procedure-group-select').val();
            var itemType = $('#item-type-select').val();
            var itemId = $('#add-item-select').val();
            var quantity = $('#add-item-qty').val();

            if (quantity == '') {
                alert('Provide item quantity');
                return;
            }

            $('#add-item-modal').modal('hide');

            cards.addCardCategoryItem(cardCategoryId, itemType, itemId, quantity, function (data) {
                loadProcedureGroup();
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
});