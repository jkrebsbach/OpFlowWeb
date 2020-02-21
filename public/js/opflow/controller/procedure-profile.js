/**
 * /procedure-profile.html page.
 */
define([
    'jquery',
    'opflow/model/cards',
    'opflow/model/item',
    'handlebars',
    'text!opflow/view/procedure-profile/profile-summary.html',
    'text!opflow/view/procedure-profile/procedure-template.html',
    'text!opflow/view/procedure-profile/required-template.html'
], function ($, cards, item, hbr,
    profileSummaryTemplate, procedureTemplate, requiredTemplate) {

        var compiledSummary = hbr.compile(profileSummaryTemplate);
        var compiledProcedure = hbr.compile(procedureTemplate);
        var compiledRequired = hbr.compile(requiredTemplate);

        var procedureProfileId = window.getParameterByName('procedureProfileId');

        var init = function () {
            $('#summary-pnl').on('click', '#save-profile-btn', saveProcedureProfile);
            $('#summary-pnl').on('click', '.add-specialty', addProcedureSpecialty);
            $('#summary-pnl').on('click', '.remove-specialty', removeProcedureSpecialty);
            $('#root-procedure').on('click', '#add-procedure-btn', showAddProcedureModal);
            $('#root-required').on('click', '#add-item-btn', showAddItemModal);

            $('#item-type-select').on('change', loadItems);

            $('#add-procedure-modal').on('click', '#save-procedure-btn', saveAddProcedure);
            $('#add-item-modal').on('click', '#save-item-btn', saveAddItem);

            $('#root-procedure').on('click', '.delete-procedure', deleteProcedure);
            $('#root-required').on('click', '.delete-item', deleteItem);
            $('#root-required').on('click', '.edit-item', editItem);
            $('#root-required').on('click', '.save-item', saveEditItem);

            refreshPage();
        };

        var refreshPage = function () {
            cards.getProcedureProfile(procedureProfileId, function (data) {
                $('#summary-pnl').html(compiledSummary(data));

                if (procedureProfileId != null) {
                    $('#procedure-pnl').html(compiledProcedure(data));
                    $('#required-pnl').html(compiledRequired(data));
                }

                $.each($('select.initializable'),
                    function (index, select) {
                        var $select = $(select);
                        $select.val($select.data('original-value'));
                    });
            });
        };

        var saveProcedureProfile = function () {
            var profileName = $('#procedure-name').val();
            var cardCategoryId = $('#procedure-group-select').val();
            var specialties = new Array();

            if (profileName == '') {
                alert('Provide profile name');
                return;
            }
            if (cardCategoryId == '') {
                alert('Provide procedure group');
                return;
            }

            $.each($('.specialty-select'), function (idx, dom) {
                var specialtyId = $(dom).val();
                if (specialtyId != '') {
                    specialties.push(specialtyId);
                }
            });

            cards.saveProcedureProfile(procedureProfileId, profileName, cardCategoryId, specialties, function (data) {
                if (procedureProfileId == null) {
                    window.location.replace('procedure-profile.html?procedureProfileId=' + data);
                } else {
                    alert('Saved');
                }
            });
        };

        var addProcedureSpecialty = function (e) {
            e.preventDefault();

            $('#secondary-service-line').children().first().clone().appendTo('#secondary-specialty-pnl');
        };

        var removeProcedureSpecialty = function (e) {
            e.preventDefault();

            $(this).closest('.row').remove();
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
                refreshPage();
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

            cards.updateCardCategoryItem(cardCategoryId, itemType, itemId, quantity, function (data) {
                refreshPage();
            });
        };

        var deleteProcedure = function (e) {
            e.preventDefault();

            var cardCategoryId = $('#procedure-group-select').val();
            var cptCode = $(this).data('id');

            var proceed = confirm('Remove this procedure?');

            if (!proceed) {
                return;
            }

            cards.deleteCardCategoryProcedure(cardCategoryId, cptCode, function (data) {
                refreshPage();
            });
        };

        var deleteItem = function (e) {
            e.preventDefault();

            var cardCategoryId = $('#procedure-group-select').val();
            var itemType = $(this).data('type');
            var itemId = $(this).data('id');

            var proceed = confirm('Remove this item?');

            if (!proceed) {
                return;
            }

            cards.deleteCardCategoryItem(cardCategoryId, itemType, itemId, function (data) {
                refreshPage();
            });
        };

        var editItem = function (e) {
            e.preventDefault();

            var $row = $(this).closest('tr');
            $row.find('.read-view').hide();
            $row.find('.edit-view').show();
        };

        var saveEditItem = function (e) {
            e.preventDefault();

            var cardCategoryId = $('#procedure-group-select').val();
            var itemType = $(this).data('type');
            var itemId = $(this).data('id');
            var quantity = $(this).closest('tr').find('.item-qty').val();

            if (quantity == '') {
                alert('Provide item quantity');
                return;
            }

            cards.updateCardCategoryItem(cardCategoryId, itemType, itemId, quantity, function (data) {
                refreshPage();
            });
        };

        // Initialize the page.
        init();

        // Public API
        return {};
});