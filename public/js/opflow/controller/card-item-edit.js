/**
 * /card-list.html page.
 */
define([
    'jquery',
    'handlebars',
    'lodash',
    'opflow/model/surgery',
    'opflow/model/item',
    'opflow/model/cards',
    'text!opflow/view/card-item-edit/card-edit-modal.html',
    'text!opflow/view/card-item-edit/list.html'
], function ($, hbr, lodash, surgery, item, cards, cardEditModal, listTemplate) {

    /**
     * Initialize the page.
     * @return void
     */
	var compiledListTemplate = hbr.compile(listTemplate);
    var deleteData = new Array();
    var editData = new Array();

    var _surgeryId;
    var _cardId;

    var init = function() {

        $('body').append(cardEditModal);

    	// Load and compile the content-app-header template for this page.
        $('#card-edit-target').on('click', '.edit-item-btn', function (e) {
            e.preventDefault();

    		var $itemRow = $(e.target).closest('.item-edit-row');
    		$itemRow.find('.read-item-field').hide();
	        $itemRow.find('.edit-item-field').show();
	    });

        $('#card-edit-target').on('click', '.delete-item-btn', function (e) {
            e.preventDefault();

            var proceed = confirm('Remove this item?');

            if (!proceed)
                return;

            var $itemRow = $(e.target).closest('.item-edit-row');
            deleteData.push({
                ItemID: $itemRow.data('item-id'),
                DeleteItem: true
            });
            $itemRow.remove();
        });

        $('#edit-card-modal').on('click', '.edit-card-item-btn', function (e) {
            editData = new Array();

            $.each($('.item-edit-row'), function (i, editRow) {
                var $itemEdit = $(editRow);
                var newOpen = $itemEdit.find('.open-edit').val();
                var newHold = $itemEdit.find('.hold-edit').val();

                if ($itemEdit.data('open') != newOpen ||
                    $itemEdit.data('hold') != newHold) {

                    editData.push({
                        ItemID: $itemEdit.data('item-id'),
                        OpenQty: newOpen,
                        HoldQty: newHold
                    });
                }
            });

            if (editData.length == 0 && deleteData.length == 0) {
                alert('No changes detected');
                return;
            }

            $('#edit-card-target-modal').modal('show');
        });

        $('#edit-card-target-modal').on('click', '.save-target-btn', function (e) {
            e.preventDefault();

            var target = $(e.target).data('target');
            var edits = _.merge(editData, deleteData);

            cards.updateQuantityRequest(_surgeryId, _cardId, target, edits, function (data) {
                    window.location.reload();
                });
        });

        $('#add-card-item-modal').on('change', '.new-card-item-type', function(e) {
            var $itemSelect = $('#add-card-item-modal').find('.new-card-item-select');
            $itemSelect.empty();
            $itemSelect.append($('<option>', {
                value: '',
                text: 'Loading...'
            }));

            var itemType = $('#add-card-item-modal').find('.new-card-item-type').val();

            item.find(itemType,
                null,
                null,
                function (items) {
                    items = _.sortBy(items, 'ItemDescription');
                    
                    $itemSelect.empty();
                    $.each(items, function (i, itemOption) {
                        $itemSelect.append($('<option>', {
                            value: itemOption.ItemID,
                            text: itemOption.ItemDescription
                        }));
                    });

                    $itemSelect.select2();
                });
        });

        $('#add-card-item-modal').on('click', '.add-card-item-btn', function (e) {
            var itemType = $('#add-card-item-modal').find('.new-card-item-type').val();
            var itemId = $('#add-card-item-modal').find('.new-card-item-select').val();
            var qtyOpen = $('#add-card-item-modal').find('.new-card-item-qty-open').val();
            var qtyHold = $('#add-card-item-modal').find('.new-card-item-qty-hold').val();

            if (itemId == '') {
                alert('Please select new item');
                return;
            }
            if (itemType != 'Tray' && (qtyOpen == '' || qtyHold == '')) {
                alert('Please provide new item quantity');
                return;
            }

            editData = new Array();
            editData.push({
                        ItemID: itemId,
                        OpenQty: qtyOpen,
                        HoldQty: qtyHold
                    });

            $('#edit-card-target-modal').modal('show');
        });

    };

    
    // Initialize the page.
    init();

    // Public API
    return {
        showSurgeryEditCard: function(surgeryId, cardId) {
            _surgeryId = surgeryId;
            _cardId = cardId;

            deleteData = new Array();

            surgery.getCardItems(surgeryId,
                function(items) {
                    var groups = _.groupBy(items, 'ItemType');
                    var groupData = new Array();
                    groupData.push({
                        GroupName: 'Equipment',
                        Items: groups.EQUIPMENT
                    });
                    groupData.push({
                        GroupName: 'Instrument',
                        Items: groups.INSTRUMENT
                    });
                    groupData.push({
                        GroupName: 'Medication',
                        Items: groups.MEDICATION
                    });
                    groupData.push({
                        GroupName: 'Supply',
                        Items: groups.SUPPLY
                    });

                    $('#card-edit-target').html(compiledListTemplate(groupData));
                });
        },
        
        showSurgeryAddItem: function(surgeryId, cardId) {
            _surgeryId = surgeryId;
            _cardId = cardId;

            deleteData = new Array();
        }
    };
});