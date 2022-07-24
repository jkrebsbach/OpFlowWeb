/**
 * /instrument-admin.html page.
 */
define(['jquery',
    'handlebars',
    'select2',
    'moment',
    'datepicker',
    'opflow/model/item',
    'text!opflow/view/instrument-admin/app-content-header.html',
    'text!opflow/view/instrument-admin/list.html'],
    function ($, hbr, select2, moment, datepicker, item, template, listTemplate) {


        var types = null;
        var categories = null;
        /**
         * Initialize the page.
         * @return void
         */
        var init = function () {

            $("#content-app-heading").on("click", '#searchButton', function () {
                searchInstruments();
            });

            $("#content-app-heading").on("click", '#clearButton', function () {
                $("#description").val(null);
                $("#type").val(null);
                $("#category").val(null);
            });

            $("#content-app-heading").on("click", '#exportButton', function () {
                exportInstruments();
            });

            $('.action-buttons-table').on("click", '#new-instrument-button', function () {
                showNewRoomModal();
            });

            $('#add-instrument-modal').on("click", '#save-instrument-button', function () {
                saveNewRoom();
            });

            $('#search-list-target').on("click", '.delete-instrument-button', function (e) {
                e.preventDefault();
                deleteRoom($(this));
            });

            $('#search-list-target').on('click', '.show-edit-item', showEditItem);

            // Asynchronously load and compile the content-app-header template for this page.
            var compiledHeader = hbr.compile(template);
            var context = { opflow: OpFlow };
            $('#content-app-heading').html(compiledHeader(context));
            $('#content-app-heading').find('.select2').select2({ width: '400px' });

            refreshPage();
        }

        var refreshPage = function () {

            if (types == null) {
                item.getInstrumentTypes(
                    function (data) {
                        types = data;
                        populateTypeDropdown();
                    }
                );
            } else {
                populateTypeDropdown();
            }
            if (categories == null) {
                item.getInstrumentCategories(
                    function (data) {
                        categories = data;
                        populateCategoryDropdown();
                    }
                );
            } else {
                populateCategoryDropdown();
            }


        }

        /**
         * Allow administrators to edit a user.
         * @param e
         */
        var showEditItem = function (e) {
            e.preventDefault();
            var $this = $(this);
            var $readRow = $this.parent().parent();
            var $editRow = $readRow.next();
            var instrumentId = $editRow.data('item-id');
            $readRow.addClass('hidden');
            $editRow
                .removeClass('hidden')

                // Save Item button clicked
                .on('click', '.item-save', function (e) {

                    // Update the user interface
                    e.preventDefault();
                    $editRow.addClass('hidden');
                    $readRow.removeClass('hidden');

                    // Persist the changes to the database.
                    var itemDescription = $editRow.find('.item-edit-description').val();
                    var itemType = $editRow.find('.item-edit-type').val();
                    var itemCategory = $editRow.find('.item-edit-category').val();
                    item.updateInstrument(instrumentId, itemDescription, itemType, itemCategory, function (data) {
                        searchInstruments();
                    });
                })

                // Discard Edits button clicked
                .on('click', '.item-cancel', function (e) {
                    e.preventDefault();
                    $editRow.addClass('hidden');
                    $readRow.removeClass('hidden');
                });
        };

        var deleteRoom = function (deleteButton) {
            var confirmDelete = confirm('Delete this instrument?');

            if (!confirmDelete)
                return;

            var roomId = deleteButton.data('room-id');

            item.deleteInstrument(roomId, function () {
                searchInstruments();
            });

        }

        var exportInstruments = function () {
            var description = $('#description').val();
            var typeId = $('#type').val();
            var categoryId = $('#category').val();

            $('#please-wait-modal').modal('show');

            item.getInstrumentExport(
                description,
                typeId, categoryId, function (data) {
                    $('#please-wait-modal').modal('hide');

                    var filename = 'InstrumentExport.csv';
                    var contentType = 'data: application/csv';
                    download(data, filename, contentType);
                }
            );
        }

        var searchInstruments = function () { //Toss in all parameters and only grab the necessary ones
            var description = $('#description').val();
            var typeId = $('#type').val();
            var categoryId = $('#category').val();

            $('#please-wait-modal').modal('show');

            item.getInstrumentsPaged(
                description,
                typeId, categoryId, 1, function (data) {
                    $('#please-wait-modal').modal('hide');

                    var context = {
                        Instruments: data.results,
                        Categories: categories,
                        Types: types
                    };
                    var compiledListTemplate = hbr.compile(listTemplate);

                    // Insert the compiled app-header-template into the DOM.
                    $('#search-list-target').html(compiledListTemplate(context));
                    $('#search-list-target').find('.select2').select2({ width: '400px' });

                    // load role & specialty dropdowns in grid
                    refreshPage();

                    $('#description').val(description);
                    $('#type').val(typeId);
                    $('#category').val(categoryId);
                }
            );
        };

        var populateCategoryDropdown = function () {
            var $categorySelects = $('.category-select');

            $categorySelects.empty();
            $categorySelects.append($('<option value=""></option'));
            $.each(categories, function (i, category) {
                $categorySelects.append($('<option>',
                    {
                        value: category.CategoryID,
                        text: category.CategoryDescription
                    }));
            });

            $.each($categorySelects, function (i, categorySelect) {
                var originalValue = $(categorySelect).data('original-value');
                if (originalValue != '') {
                    $(categorySelect).val(originalValue);
                }
            });
        };

        var populateTypeDropdown = function () {
            var $typeSelects = $('.type-select');

            $typeSelects.empty();
            $typeSelects.append($('<option value=""></option'));
            $.each(types, function (i, type) {
                $typeSelects.append($('<option>',
                    {
                        value: type.TypeID,
                        text: type.TypeDescription
                    }));
            });

            $.each($typeSelects, function (i, typeSelects) {
                var originalValue = $(typeSelects).data('original-value');
                if (originalValue != '') {
                    $(typeSelects).val(originalValue);
                }
            });
        };

        var showNewInstrumentModal = function () {
            $('#new-room-id').val('');
            $('#new-room-description').val('');
            $('#new-room-type').val('');
            $('#new-user-group').val('');


            $('#add-instrument-modal').modal('show');
        };

        var saveNewInstrument = function () {
            var itemDescription = $('#new-instrument-description').val();
            var itemType = $('#new-instrument-type').val();
            var itemCategory = $('#new-instrument-group').val();

            item.createInstrument(itemDescription, itemType, itemCategory, function (data) {
                $('#add-instrument-modal').modal('hide');

                // refresh user table as appropriate
                searchInstruments();
            });
        }

        // Initialize the page.
        init();

        // Public API
        return {};
    });