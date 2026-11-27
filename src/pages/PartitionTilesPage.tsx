import "./PartitionTilesPage.css";
import { useEffect, useRef } from "react";
import type { ChangeEvent, FC } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { PartitionRwFilter } from "../components/PartitionRwFilter";
import { PartitionCard } from "../components/PartitionCard";
import { PartitionPagination } from "../components/PartitionPagination";
import "../components/PartitionPagination.css";
import { ROUTES } from "../Routes";
import type { AppDispatch } from "../store";
import {
  deletePartitionSystem,
  getPartitionSystemsList,
  setPartitionPageAction,
  setPartitionRwFromAction,
  setPartitionRwToAction,
  usePartitionError,
  usePartitionLoading,
  usePartitionPage,
  usePartitionRwFrom,
  usePartitionRwTo,
  usePartitionSystems,
  usePartitionTotalPages,
} from "../slices/partitionSystemsSlice";
import { usePartitionIsAuthenticated } from "../slices/partitionUserSlice";
import type { PartitionSystem } from "../modules/partitionTypes";
import { PARTITION_RW_MAX, PARTITION_RW_MIN } from "../modules/partitionMock";
import { usePartitionImageSearch } from "../hooks/usePartitionImageSearch";
import { PARTITION_SEARCH_TOP_K, PARTITION_SIMILARITY_THRESHOLD } from "../modules/partitionSimilarity";

// Страница «Плитка конструкций»: тёмная шапка с фильтром по Rw и карточки в две колонки.
// Список загружается из веб-сервиса через thunk getPartitionSystemsList,
// значения фильтра хранятся в Redux и сохраняются при переходе в ленту и обратно
export const PartitionTilesPage: FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const rwFrom = usePartitionRwFrom();
  const rwTo = usePartitionRwTo();
  const currentPage = usePartitionPage();
  const totalPages = usePartitionTotalPages();
  const partitionSystems = usePartitionSystems();
  const loading = usePartitionLoading();
  const error = usePartitionError();
  const isAuthenticated = usePartitionIsAuthenticated();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { hits, bestScore, ready, progress, error: searchError, searchByImage, resetSearch } = usePartitionImageSearch(
    partitionSystems.map((partitionSystem) => ({
      id: partitionSystem.partitionSystemId,
      description: partitionSystem.partitionAcousticSummary ?? "",
    })),
  );

  // при открытии страницы и при смене страницы — запрос списка с текущим фильтром
  useEffect(() => {
    dispatch(getPartitionSystemsList());
  }, [dispatch, currentPage]);

  // новый фильтр всегда с первой страницы; если она уже открыта, запрашиваем сразу
  const handleFilter = () => {
    if (currentPage === 1) {
      dispatch(getPartitionSystemsList());
    } else {
      dispatch(setPartitionPageAction(1));
    }
  };

  const handlePageChange = (page: number) => {
    dispatch(setPartitionPageAction(page));
  };

  // «Удалить» у своей конструкции: подтверждение, затем thunk deletePartitionSystem
  const handleDelete = (partitionSystem: PartitionSystem) => {
    if (window.confirm(`Удалить конструкцию «${partitionSystem.partitionName}»?`)) {
      dispatch(deletePartitionSystem(partitionSystem.partitionSystemId));
    }
  };

  const handleCardClick = (partitionSystemId: number) => {
    navigate(`${ROUTES.PARTITION_FEED}/${partitionSystemId}`);
  };

  const handleImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) searchByImage(file);
  };

  const handleResetSearch = () => {
    resetSearch();
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const shownSystems = hits
    ? hits.flatMap((hit) => {
        const partitionSystem = partitionSystems.find((item) => item.partitionSystemId === hit.id);
        return partitionSystem ? [{ partitionSystem, score: hit.score }] : [];
      })
    : partitionSystems.map((partitionSystem) => ({ partitionSystem, score: null as number | null }));

  return (
    <>
      <header className="partitionHeader">
        <h1 className="partitionHeaderTitle">Каталог перегородок</h1>
        <PartitionRwFilter
          rwFrom={rwFrom}
          rwTo={rwTo}
          rwMin={PARTITION_RW_MIN}
          rwMax={PARTITION_RW_MAX}
          setRwFrom={(value) => dispatch(setPartitionRwFromAction(value))}
          setRwTo={(value) => dispatch(setPartitionRwToAction(value))}
          onSubmit={handleFilter}
          loading={loading}
        />
        <div className="partitionImageSearch">
          <label className="partitionImageSearchLabel">
            Поиск по фото
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImage}
              disabled={!ready || loading}
            />
          </label>
          {hits && (
            <button type="button" className="partitionImageSearchReset" onClick={handleResetSearch}>
              Сбросить
            </button>
          )}
          {!ready && <span className="partitionImageSearchStatus">Модель SigLIP: {Math.round(progress * 100)}%</span>}
          {ready && !hits && (
            <span className="partitionImageSearchStatus">
              Порог {PARTITION_SIMILARITY_THRESHOLD}, не больше {PARTITION_SEARCH_TOP_K} с этой страницы
            </span>
          )}
        </div>
      </header>

      <section className="partitionCatalog">
        <div className="partitionGrid">
          {error && <p className="partitionEmptyMessage">{error}</p>}
          {searchError && <p className="partitionEmptyMessage">{searchError}</p>}
          {!loading && !error && !hits && !partitionSystems.length && (
            <p className="partitionEmptyMessage">Конструкций с таким индексом Rw не найдено.</p>
          )}
          {hits && !shownSystems.length && (
            <p className="partitionEmptyMessage">
              На этой странице нет конструкции со сходством выше {PARTITION_SIMILARITY_THRESHOLD}
              {bestScore !== null ? ` (лучшее ${bestScore.toFixed(2)})` : ""}.
            </p>
          )}
          {shownSystems.map(({ partitionSystem, score }) => (
            <PartitionCard
              key={partitionSystem.partitionSystemId}
              partitionName={partitionSystem.partitionName}
              partitionThicknessMm={partitionSystem.partitionThicknessMm}
              soundIndexRw={partitionSystem.soundIndexRw}
              partitionPhotoUrl={partitionSystem.partitionPhotoUrl}
              partitionLikesCount={partitionSystem.partitionLikesCount}
              partitionIsLiked={isAuthenticated && partitionSystem.partitionIsLiked === 1}
              partitionSimilarity={score}
              onClick={() => handleCardClick(partitionSystem.partitionSystemId)}
              // признак для удаления: своя конструкция (partitionIsMine = 1) и выполнен вход
              onDelete={
                isAuthenticated && partitionSystem.partitionIsMine === 1
                  ? () => handleDelete(partitionSystem)
                  : undefined
              }
              deleteDisabled={loading}
            />
          ))}
        </div>
        <div className="partitionPaginationWrap">
          <PartitionPagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </div>
      </section>
    </>
  );
};
